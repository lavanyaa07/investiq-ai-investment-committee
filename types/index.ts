export interface Company {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
  exchange: string;
  logo: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: string;
  description: string;
}

export interface FinancialMetric {
  label: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: string;
  color: string;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  summary: string;
  url: string;
  category: string;
}

export interface Score {
  category: string;
  score: number;
  maxScore: number;
  color: string;
  description: string;
}

export interface OverallScore {
  value: number;
  grade: string;
  label: string;
  scores: Score[];
}

// ── Renamed: BUY→INVEST, HOLD→WATCHLIST, SELL→PASS ─────────────────
export type InvestmentAction = 'INVEST' | 'WATCHLIST' | 'PASS';

export interface Recommendation {
  action: InvestmentAction;
  targetPrice: number;
  currentPrice: number;
  upside: number;
  timeHorizon: string;
  confidence: number;
  rationale: string[];
  risks: string[];
}

// ── AI Agent types ────────────────────────────────────────────────────
export type AgentType = 'financial' | 'news' | 'risk' | 'committee';

export interface AgentReasoning {
  point: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface AgentAnalysis {
  agentId: AgentType;
  agentName: string;
  agentRole: string;
  icon: string;
  gradientFrom: string;
  gradientTo: string;
  recommendation: InvestmentAction;
  confidence: number;
  summary: string;
  reasoning: AgentReasoning[];
  metrics: { label: string; value: string; trend?: 'up' | 'down' | 'flat' }[];
  processingTime: string;
}

export interface CommitteeDecision {
  finalRecommendation: InvestmentAction;
  confidence: number;
  consensusSummary: string;
  agentVotes: { agentId: AgentType; vote: InvestmentAction; weight: number }[];
  keyFactors: string[];
  dissent?: string;
  meetingDate: string;
}

// ── Legacy committee types (kept for backward compat if needed) ────────
export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  vote: InvestmentAction;
  conviction: 'High' | 'Medium' | 'Low';
  comment: string;
  yearsExperience: number;
}

export interface CommitteeData {
  meetingDate: string;
  consensus: InvestmentAction;
  votingBreakdown: { invest: number; watchlist: number; pass: number };
  members: CommitteeMember[];
}

export interface SearchResult {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
}
