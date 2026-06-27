import { CommitteeData, InvestmentAction } from '@/types';
import styles from './CommitteeCard.module.css';

interface CommitteeCardProps {
  data: CommitteeData;
}

const voteConfig: Record<InvestmentAction, { color: string; bg: string; border: string }> = {
  INVEST:    { color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)' },
  WATCHLIST: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)' },
  PASS:      { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.25)'  },
};

const convictionConfig = {
  High:   { label: 'High Conviction',   color: '#10b981' },
  Medium: { label: 'Medium Conviction', color: '#f59e0b' },
  Low:    { label: 'Low Conviction',    color: '#6b7280' },
};

export default function CommitteeCard({ data }: CommitteeCardProps) {
  const totalVotes = data.votingBreakdown.invest + data.votingBreakdown.watchlist + data.votingBreakdown.pass;
  const consensusConfig = voteConfig[data.consensus];

  return (
    <div className={`card ${styles.card}`} id="committee-card">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Investment Committee</h2>
          <p className={styles.subtitle}>Meeting held {data.meetingDate}</p>
        </div>
        <div
          className={styles.consensusBadge}
          style={{ color: consensusConfig.color, background: consensusConfig.bg, borderColor: consensusConfig.border }}
        >
          Consensus: {data.consensus}
        </div>
      </div>

      {/* Voting breakdown */}
      <div className={styles.votingBar}>
        <div
          className={styles.votingSegment}
          style={{ width: `${(data.votingBreakdown.invest / totalVotes) * 100}%`, background: '#10b981' }}
          title={`${data.votingBreakdown.invest} INVEST`}
        />
        <div
          className={styles.votingSegment}
          style={{ width: `${(data.votingBreakdown.watchlist / totalVotes) * 100}%`, background: '#f59e0b' }}
          title={`${data.votingBreakdown.watchlist} WATCHLIST`}
        />
        <div
          className={styles.votingSegment}
          style={{ width: `${(data.votingBreakdown.pass / totalVotes) * 100}%`, background: '#ef4444' }}
          title={`${data.votingBreakdown.pass} PASS`}
        />
      </div>

      <div className={styles.voteLegend}>
        <span className={styles.legendItem} style={{ color: '#10b981' }}>
          <span className={styles.legendDot} style={{ background: '#10b981' }} />
          INVEST {data.votingBreakdown.invest}
        </span>
        <span className={styles.legendItem} style={{ color: '#f59e0b' }}>
          <span className={styles.legendDot} style={{ background: '#f59e0b' }} />
          WATCHLIST {data.votingBreakdown.watchlist}
        </span>
        <span className={styles.legendItem} style={{ color: '#ef4444' }}>
          <span className={styles.legendDot} style={{ background: '#ef4444' }} />
          PASS {data.votingBreakdown.pass}
        </span>
      </div>

      <div className="divider" />

      {/* Members */}
      <div className={styles.members}>
        {data.members.map((member) => {
          const vote = voteConfig[member.vote];
          const conviction = convictionConfig[member.conviction];
          return (
            <div key={member.id} className={styles.memberCard} id={`committee-member-${member.id}`}>
              <div className={styles.avatar}>{member.avatar}</div>
              <div className={styles.memberInfo}>
                <div className={styles.memberHeader}>
                  <div>
                    <div className={styles.memberName}>{member.name}</div>
                    <div className={styles.memberRole}>{member.role} · {member.yearsExperience}yr exp</div>
                  </div>
                  <div className={styles.memberBadges}>
                    <span
                      className={styles.voteBadge}
                      style={{ color: vote.color, background: vote.bg, borderColor: vote.border }}
                    >
                      {member.vote}
                    </span>
                    <span className={styles.convictionBadge} style={{ color: conviction.color }}>
                      {conviction.label}
                    </span>
                  </div>
                </div>
                <p className={styles.memberComment}>&ldquo;{member.comment}&rdquo;</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
