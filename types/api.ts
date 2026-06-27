// ────────────────────────────────────────────────────────────────────────────
// API Request / Response Types
// Separate from UI types in /types/index.ts — these model the REST contract.
// ────────────────────────────────────────────────────────────────────────────

// ── Request ──────────────────────────────────────────────────────────────────

export interface ResearchRequest {
  company: string; // company name or ticker symbol, e.g. "Tesla" or "TSLA"
}

// ── Shared primitives ─────────────────────────────────────────────────────────

export type InvestmentAction = 'INVEST' | 'WATCHLIST' | 'PASS';
export type Sentiment = 'positive' | 'negative' | 'neutral';
export type Trend = 'up' | 'down' | 'flat';
export type ConvictionLevel = 'High' | 'Medium' | 'Low';

// ── Company ───────────────────────────────────────────────────────────────────

export interface CompanyInfo {
  name: string;
  ticker: string;
  sector: string;
  industry: string;
  exchange: string;
  marketCap: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  description: string;
}

// ── Score ─────────────────────────────────────────────────────────────────────

export interface ScoreDimension {
  category: string;
  score: number;      // 0–100
  description: string;
}

export interface ScoreData {
  overall: number;    // 0–100
  grade: string;      // A+, A, B+, B, C+, C, D, F
  label: string;      // "Strong Invest", "Watchlist", etc.
  dimensions: ScoreDimension[];
}

// ── Recommendation ────────────────────────────────────────────────────────────

export interface RecommendationData {
  action: InvestmentAction;
  targetPrice: number;
  currentPrice: number;
  upsidePercent: number;
  timeHorizon: string;
  rationale: string[];
  risks: string[];
}

// ── Financial Analysis ────────────────────────────────────────────────────────

export interface FinancialMetric {
  label: string;
  value: string;
  changePercent: number;
  trend: Trend;
}

export interface FinancialAnalysis {
  agentRecommendation: InvestmentAction;
  confidence: number;
  summary: string;
  metrics: FinancialMetric[];
  reasoning: { point: string; sentiment: Sentiment }[];
}

// ── News Analysis ──────────────────────────────────────────────────────────────

export interface NewsItem {
  title: string;
  source: string;
  publishedAt: string;
  sentiment: Sentiment;
  category: string;
  summary: string;
}

export interface NewsAnalysis {
  agentRecommendation: InvestmentAction;
  confidence: number;
  summary: string;
  sentimentBreakdown: {
    positive: number;
    negative: number;
    neutral: number;
    overallScore: number; // 0–100
  };
  topStories: NewsItem[];
  reasoning: { point: string; sentiment: Sentiment }[];
}

// ── Risk Analysis ──────────────────────────────────────────────────────────────

export interface RiskFactor {
  category: string;
  level: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
}

export interface RiskAnalysis {
  agentRecommendation: InvestmentAction;
  confidence: number;
  summary: string;
  riskFactors: RiskFactor[];
  reasoning: { point: string; sentiment: Sentiment }[];
}

// ── Committee Decision ─────────────────────────────────────────────────────────

export interface AgentVote {
  agentName: string;
  agentId: 'financial' | 'news' | 'risk';
  vote: InvestmentAction;
  confidence: number;
  weight: number; // percentage weight in final decision
}

export interface CommitteeDecision {
  finalRecommendation: InvestmentAction;
  confidence: number;
  consensusSummary: string;
  agentVotes: AgentVote[];
  keyFactors: string[];
  dissent: string | null;
  meetingDate: string;
}

// ── Top-level Response ─────────────────────────────────────────────────────────

export interface ResearchResponse {
  company: CompanyInfo;
  summary: string;
  score: ScoreData;
  confidence: number;
  recommendation: RecommendationData;
  financialAnalysis: FinancialAnalysis;
  newsAnalysis: NewsAnalysis;
  riskAnalysis: RiskAnalysis;
  committeeDecision: CommitteeDecision;
  meta: {
    requestId: string;
    processedAt: string;   // ISO-8601
    processingTimeMs: number;
    dataSource: 'mock' | 'live';
    version: string;
  };
}

// ── Error Response ─────────────────────────────────────────────────────────────

export interface ApiError {
  error: string;
  code: string;
  statusCode: number;
  details?: string;
  requestId: string;
  timestamp: string;
}
