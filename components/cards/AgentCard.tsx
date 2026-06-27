'use client';

import { useState } from 'react';
import { AgentAnalysis, InvestmentAction } from '@/types';
import styles from './AgentCard.module.css';

interface AgentCardProps {
  agent: AgentAnalysis;
  index?: number;
}

const actionConfig: Record<InvestmentAction, { color: string; bg: string; border: string; label: string; icon: string }> = {
  INVEST:    { color: '#10b981', bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.3)',  label: 'INVEST',    icon: '↑' },
  WATCHLIST: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', label: 'WATCHLIST', icon: '→' },
  PASS:      { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.3)',  label: 'PASS',      icon: '↓' },
};

const sentimentStyle = {
  positive: { color: '#10b981', icon: '▲' },
  negative: { color: '#ef4444', icon: '▼' },
  neutral:  { color: '#94a3b8', icon: '●' },
};

const trendIcon = { up: '↑', down: '↓', flat: '→' } as const;
const trendColor = { up: '#10b981', down: '#ef4444', flat: '#94a3b8' } as const;

export default function AgentCard({ agent, index = 0 }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const rec = actionConfig[agent.recommendation];

  return (
    <div
      className={`${styles.card} animate-fade-in-up`}
      style={{ animationDelay: `${index * 120}ms` }}
      id={`agent-card-${agent.agentId}`}
    >
      {/* Gradient top border */}
      <div
        className={styles.topBorder}
        style={{ background: `linear-gradient(90deg, ${agent.gradientFrom}, ${agent.gradientTo})` }}
      />

      {/* Ambient glow */}
      <div
        className={styles.ambientGlow}
        style={{ background: `radial-gradient(ellipse at top left, ${agent.gradientFrom}18 0%, transparent 65%)` }}
      />

      <div className={styles.inner}>
        {/* Header row */}
        <div className={styles.header}>
          <div className={styles.agentMeta}>
            {/* Icon badge */}
            <div
              className={styles.iconBadge}
              style={{ background: `linear-gradient(135deg, ${agent.gradientFrom}22, ${agent.gradientTo}22)`, borderColor: `${agent.gradientFrom}40` }}
            >
              <span className={styles.icon}>{agent.icon}</span>
            </div>
            <div className={styles.agentInfo}>
              <div className={styles.agentName}>{agent.agentName}</div>
              <div className={styles.agentRole}>{agent.agentRole}</div>
            </div>
          </div>

          {/* Recommendation badge */}
          <div
            className={styles.recBadge}
            style={{ color: rec.color, background: rec.bg, borderColor: rec.border }}
            aria-label={`Agent recommendation: ${rec.label}`}
          >
            <span>{rec.icon}</span>
            {rec.label}
          </div>
        </div>

        {/* Confidence bar */}
        <div className={styles.confidenceSection}>
          <div className={styles.confidenceRow}>
            <span className={styles.confidenceLabel}>Agent Confidence</span>
            <span className={styles.confidenceValue} style={{ color: agent.gradientFrom }}>
              {agent.confidence}%
            </span>
          </div>
          <div className={styles.confidenceTrack}>
            <div
              className={styles.confidenceFill}
              style={{
                width: `${agent.confidence}%`,
                background: `linear-gradient(90deg, ${agent.gradientFrom}, ${agent.gradientTo})`,
                boxShadow: `0 0 10px ${agent.gradientFrom}50`,
              }}
            />
          </div>
        </div>

        {/* Summary */}
        <p className={styles.summary}>{agent.summary}</p>

        {/* Key metrics row */}
        <div className={styles.metricsRow}>
          {agent.metrics.map((m) => (
            <div key={m.label} className={styles.metric}>
              <span className={styles.metricLabel}>{m.label}</span>
              <span
                className={styles.metricValue}
                style={{ color: m.trend ? trendColor[m.trend] : 'var(--text-primary)' }}
              >
                {m.trend && <span className={styles.trendIcon}>{trendIcon[m.trend]}</span>}
                {m.value}
              </span>
            </div>
          ))}
        </div>

        {/* Expand / collapse reasoning */}
        <button
          className={styles.expandBtn}
          onClick={() => setExpanded(!expanded)}
          style={{ color: agent.gradientFrom }}
          id={`agent-expand-${agent.agentId}`}
          aria-expanded={expanded}
        >
          <span>{expanded ? 'Hide' : 'Show'} Reasoning ({agent.reasoning.length} points)</span>
          <span className={`${styles.chevron} ${expanded ? styles.chevronUp : ''}`}>›</span>
        </button>

        {/* Reasoning list */}
        {expanded && (
          <div className={styles.reasoningList}>
            {agent.reasoning.map((r, i) => {
              const s = sentimentStyle[r.sentiment];
              return (
                <div key={i} className={styles.reasoningItem} style={{ animationDelay: `${i * 50}ms` }}>
                  <span className={styles.reasoningIcon} style={{ color: s.color }}>{s.icon}</span>
                  <span className={styles.reasoningText}>{r.point}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Processing time */}
        <div className={styles.footer}>
          <span className={styles.processingTime}>⚡ Processed in {agent.processingTime}</span>
        </div>
      </div>
    </div>
  );
}
