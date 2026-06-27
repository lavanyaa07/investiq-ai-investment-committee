'use client';

import { useEffect, useState } from 'react';
import { OverallScore } from '@/types';
import styles from './ScoreCard.module.css';

interface ScoreCardProps {
  data: OverallScore;
}

const gradeColors: Record<string, string> = {
  'A+': '#10b981',
  'A':  '#10b981',
  'A-': '#34d399',
  'B+': '#6366f1',
  'B':  '#6366f1',
  'B-': '#818cf8',
  'C+': '#f59e0b',
  'C':  '#f59e0b',
  'C-': '#fb923c',
  'D':  '#ef4444',
  'F':  '#ef4444',
};

export default function ScoreCard({ data }: ScoreCardProps) {
  const [animated, setAnimated] = useState(false);
  const gradeColor = gradeColors[data.grade] ?? '#6366f1';
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference * (1 - data.value / 100);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`card ${styles.card}`} id="score-card">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Investment Score</h2>
          <p className={styles.subtitle}>AI-powered composite rating across 6 dimensions</p>
        </div>
        <div
          className={styles.gradeBadge}
          style={{ color: gradeColor, borderColor: `${gradeColor}40`, background: `${gradeColor}15` }}
        >
          {data.grade}
        </div>
      </div>

      <div className={styles.body}>
        {/* Circular gauge */}
        <div className={styles.gaugeWrapper}>
          <svg className={styles.gauge} width="140" height="140" viewBox="0 0 140 140">
            {/* Background track */}
            <circle
              cx="70" cy="70" r="54"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="10"
            />
            {/* Animated fill */}
            <circle
              cx="70" cy="70" r="54"
              fill="none"
              stroke={gradeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={animated ? dashOffset : circumference}
              style={{
                transform: 'rotate(-90deg)',
                transformOrigin: 'center',
                transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                filter: `drop-shadow(0 0 8px ${gradeColor}60)`,
              }}
            />
            {/* Score text */}
            <text x="70" y="64" textAnchor="middle" className={styles.gaugeValue} fill={gradeColor}>
              {data.value}
            </text>
            <text x="70" y="80" textAnchor="middle" className={styles.gaugeMax} fill="rgba(255,255,255,0.3)">
              / 100
            </text>
          </svg>
          <div className={styles.gaugeLabel} style={{ color: gradeColor }}>
            {data.label}
          </div>
        </div>

        {/* Score breakdown */}
        <div className={styles.breakdown}>
          {data.scores.map((score, i) => (
            <div key={score.category} className={styles.scoreRow} style={{ animationDelay: `${i * 80}ms` }}>
              <div className={styles.scoreLabel}>
                <span className={styles.scoreName}>{score.category}</span>
                <span className={styles.scoreValue} style={{ color: score.color }}>
                  {score.score}
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: animated ? `${(score.score / score.maxScore) * 100}%` : '0%',
                    background: score.color,
                    transition: `width 0.9s cubic-bezier(0.4, 0, 0.2, 1) ${i * 80}ms`,
                    boxShadow: `0 0 8px ${score.color}50`,
                  }}
                />
              </div>
              <div className={styles.scoreDesc}>{score.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
