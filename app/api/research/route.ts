// ── Vercel runtime configuration ────────────────────────────────────────────
// maxDuration: 60s needed because Tavily (5 parallel searches) + OpenRouter
// (up to 3 retry attempts) can take 20-50s on slow free-tier models.
// Free Vercel tier allows 10s — upgrade to Pro for full AI functionality.
// The app always falls back to mock data when the limit is exceeded.
export const maxDuration = 60;          // seconds (Vercel Pro max: 300)
export const dynamic    = 'force-dynamic'; // never cache API responses

import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import {
  generateInvestmentAnalysis,
  GeminiError,
} from '@/lib/gemini';
import type { GeminiAnalysisResult } from '@/lib/gemini';
import {
  searchCompanyResearch,
  TavilyError,
} from '@/lib/tavily';
import type { TavilyResearchResult } from '@/lib/tavily';
import type {
  ResearchResponse,
  ApiError,
  CommitteeDecision,
  FinancialAnalysis,
  NewsAnalysis,
  RiskAnalysis,
  ScoreData,
  RecommendationData,
  CompanyInfo,
} from '@/types/api';

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

function errorResponse(
  message: string,
  code: string,
  statusCode: number,
  requestId: string,
  details?: string,
): NextResponse<ApiError> {
  return NextResponse.json(
    {
      error: message,
      code,
      statusCode,
      details,
      requestId,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode },
  );
}

/** Resolve a company name or ticker to a canonical ticker key for the mock DB. */
function resolveCompany(input: string): string {
  const normalized = input.trim().toUpperCase();

  // Direct ticker match
  if (MOCK_DB[normalized]) return normalized;

  // Fuzzy name match
  const nameMap: Record<string, string> = {
    TESLA: 'TSLA',
    'TESLA INC': 'TSLA',
    APPLE: 'AAPL',
    'APPLE INC': 'AAPL',
    NVIDIA: 'NVDA',
    'NVIDIA CORP': 'NVDA',
    'NVIDIA CORPORATION': 'NVDA',
    MICROSOFT: 'MSFT',
    'MICROSOFT CORP': 'MSFT',
    'MICROSOFT CORPORATION': 'MSFT',
    ALPHABET: 'GOOGL',
    GOOGLE: 'GOOGL',
    'ALPHABET INC': 'GOOGL',
    AMAZON: 'AMZN',
    'AMAZON INC': 'AMZN',
    'AMAZON.COM': 'AMZN',
    META: 'META',
    'META PLATFORMS': 'META',
    'META PLATFORMS INC': 'META',
  };

  return nameMap[normalized] ?? 'DEFAULT';
}

// ────────────────────────────────────────────────────────────────────────────
// Mock Data Database
// ────────────────────────────────────────────────────────────────────────────

const MOCK_DB: Record<string, Omit<ResearchResponse, 'meta'>> = {
  AAPL: {
    company: {
      name: 'Apple Inc.',
      ticker: 'AAPL',
      sector: 'Technology',
      industry: 'Consumer Electronics',
      exchange: 'NASDAQ',
      marketCap: '$2.94T',
      currentPrice: 189.84,
      priceChange: 2.34,
      priceChangePercent: 1.25,
      description:
        'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide, serving consumers, businesses, and education markets.',
    },
    summary:
      "Apple presents a high-conviction INVEST opportunity underpinned by its $99B free-cash-flow engine, the Apple Intelligence AI upgrade super-cycle, and a 2B+ device ecosystem that generates durable, high-margin recurring revenue. The committee's primary concern is China concentration (18% of revenue) and escalating App Store regulatory pressure — risks that are real but manageable and partially priced in at current levels.",
    score: {
      overall: 84,
      grade: 'A',
      label: 'Strong Invest',
      dimensions: [
        { category: 'Fundamentals', score: 88, description: 'Exceptional balance sheet and cash generation' },
        { category: 'Growth',       score: 76, description: 'Solid growth across services and hardware segments' },
        { category: 'Momentum',     score: 82, description: 'Strong price action relative to sector peers' },
        { category: 'Valuation',    score: 71, description: 'Slight premium vs sector, justified by quality' },
        { category: 'Sentiment',    score: 90, description: 'Highly positive analyst and retail sentiment' },
        { category: 'Risk',         score: 85, description: 'Low volatility, strong competitive moat' },
      ],
    },
    confidence: 85,
    recommendation: {
      action: 'INVEST',
      targetPrice: 225.00,
      currentPrice: 189.84,
      upsidePercent: 18.52,
      timeHorizon: '12 months',
      rationale: [
        'Apple Intelligence AI features create a compelling upgrade cycle catalyst for the iPhone 16 series',
        'Services segment delivering record margins with accelerating global subscriber growth',
        'Vision Pro spatial computing establishes Apple in an entirely new product category',
        '$110B share buyback program signals deep management confidence in long-term value',
        '2B+ active devices drive recurring ecosystem revenue with minimal churn',
      ],
      risks: [
        'China revenue (18%) faces geopolitical and macro headwinds',
        'DOJ and EU regulatory pressure on App Store could impact 15% of Services revenue',
        'Smartphone market saturation limits hardware unit growth ceiling',
      ],
    },
    financialAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 88,
      summary:
        "Apple demonstrates exceptional financial health with record Services margins offsetting hardware cyclicality. The $99B free cash flow engine and $110B buyback program signal deep management conviction. P/E of 29.5x is modest relative to Apple's historical 25–35x range.",
      metrics: [
        { label: 'Revenue (TTM)',  value: '$394.3B', changePercent:  2.8,   trend: 'up'   },
        { label: 'EPS (TTM)',      value: '$6.43',   changePercent: 12.4,   trend: 'up'   },
        { label: 'Gross Margin',   value: '45.2%',   changePercent:  1.4,   trend: 'up'   },
        { label: 'Free Cash Flow', value: '$99.1B',  changePercent:  8.1,   trend: 'up'   },
        { label: 'P/E Ratio',      value: '29.5x',   changePercent: -3.2,   trend: 'flat' },
        { label: 'Debt/Equity',    value: '1.73x',   changePercent: -0.12,  trend: 'flat' },
      ],
      reasoning: [
        { point: 'Services revenue hit a record $24.2B, up 14% YoY at 70%+ gross margins', sentiment: 'positive' },
        { point: 'Free cash flow of $99.1B provides fortress-level capital return capacity', sentiment: 'positive' },
        { point: 'P/E of 29.5x is within Apple\'s historical fair-value range of 25–35x', sentiment: 'positive' },
        { point: 'Hardware revenue declined 3% in Greater China — a segment to watch', sentiment: 'negative' },
        { point: 'Debt/equity of 1.73x is elevated but entirely manageable given cash generation', sentiment: 'neutral' },
      ],
    },
    newsAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 84,
      summary:
        'News flow is decisively bullish. Apple Intelligence is generating substantial media coverage and consumer excitement, while Vision Pro enterprise traction stories are emerging across healthcare and education. The sole material headwind is intensifying DOJ/EU regulatory narrative.',
      sentimentBreakdown: { positive: 82, negative: 12, neutral: 6, overallScore: 76 },
      topStories: [
        { title: 'Apple Vision Pro Sales Exceed Analyst Expectations', source: 'Bloomberg', publishedAt: '2 hours ago', sentiment: 'positive', category: 'Products', summary: 'Spatial computing headset seeing stronger-than-anticipated enterprise demand.' },
        { title: 'Apple Expands AI Features Across Entire Device Lineup', source: 'Reuters', publishedAt: '5 hours ago', sentiment: 'positive', category: 'AI', summary: 'On-device Apple Intelligence capabilities rolling out across iOS, macOS, and iPadOS.' },
        { title: 'DOJ Antitrust Probe Casts Shadow Over App Store Revenue', source: 'WSJ', publishedAt: '1 day ago', sentiment: 'negative', category: 'Regulatory', summary: 'Federal regulators intensifying scrutiny of App Store 30% commission model.' },
        { title: 'iPhone 16 Pre-Orders Tracking 12% Ahead of iPhone 15 Launch', source: 'CNBC', publishedAt: '2 days ago', sentiment: 'positive', category: 'Sales', summary: 'Strongest iPhone upgrade cycle in three years fueled by AI features.' },
      ],
      reasoning: [
        { point: 'iPhone 16 pre-orders tracking 12% above iPhone 15 — signals a strong upgrade cycle', sentiment: 'positive' },
        { point: 'Apple Intelligence dominated tech media for 3 weeks — rare sustained positive attention', sentiment: 'positive' },
        { point: 'DOJ antitrust probe narrative is intensifying — App Store at risk could impact 15% of Services revenue', sentiment: 'negative' },
        { point: 'EU Digital Markets Act compliance will create a near-term ~50bps margin headwind', sentiment: 'negative' },
      ],
    },
    riskAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 79,
      summary:
        "Apple's risk profile is well-managed but not without meaningful exposure. China concentration, App Store regulatory pressure, and Android competition represent real headwinds. The 2B+ device ecosystem moat provides durable insulation and the $162B cash buffer covers virtually any near-term stress scenario.",
      riskFactors: [
        { category: 'Geopolitical',   level: 'Medium',   description: '18% revenue exposure to Greater China in a deteriorating trade environment' },
        { category: 'Regulatory',     level: 'High',     description: 'Simultaneous DOJ, EU DMA, and UK CMA attacks on App Store — worst-case impact ~$8B/year' },
        { category: 'Competition',    level: 'Medium',   description: 'Samsung and Huawei Mate series compete directly in the premium Android segment' },
        { category: 'Debt',           level: 'Low',      description: 'Debt/equity of 1.73x is elevated but $162B cash covers all obligations comfortably' },
        { category: 'Concentration',  level: 'Low',      description: 'No single customer exceeds 5% of revenue — well-diversified base' },
      ],
      reasoning: [
        { point: "China revenue (18%) creates geopolitical concentration risk in a deteriorating trade environment", sentiment: 'negative' },
        { point: 'App Store faces simultaneous regulatory attacks — worst-case impact ~$8B/year in revenue', sentiment: 'negative' },
        { point: '$162B in cash equivalents provides a massive buffer against any near-term stress scenario', sentiment: 'positive' },
        { point: "iPhone switching cost remains the highest in the industry at ~$1,500 effective per user", sentiment: 'positive' },
        { point: 'No near-term debt maturities — refinancing risk is negligible through 2027', sentiment: 'positive' },
      ],
    },
    committeeDecision: {
      finalRecommendation: 'INVEST',
      confidence: 85,
      consensusSummary:
        "After reviewing all three analyst reports, the committee reaches a high-conviction INVEST decision. Apple's combination of a $99B free cash flow engine, the Apple Intelligence upgrade cycle, and a dominant 2B+ device ecosystem creates a compelling multi-year compounding opportunity. Services margins of 70%+ provide durable earnings quality. The 12-month target of $225 represents 18.5% upside with a favorable asymmetric risk profile.",
      agentVotes: [
        { agentName: 'Financial Analyst', agentId: 'financial', vote: 'INVEST',    confidence: 88, weight: 40 },
        { agentName: 'News Analyst',      agentId: 'news',      vote: 'INVEST',    confidence: 84, weight: 35 },
        { agentName: 'Risk Analyst',      agentId: 'risk',      vote: 'INVEST',    confidence: 79, weight: 25 },
      ],
      keyFactors: [
        'Record Services revenue at 70%+ gross margins is the primary thesis driver',
        'Apple Intelligence creates the strongest iPhone upgrade cycle since Face ID',
        '$110B buyback program directly supports EPS accretion through 2026',
        'Vision Pro establishing early presence in the spatial computing market',
      ],
      dissent: 'Risk Analyst flagged China concentration risk (18% revenue) as an underappreciated tail risk. The committee recommends sizing positions at no more than 8% of a diversified portfolio.',
      meetingDate: 'June 18, 2025',
    },
  },

  TSLA: {
    company: {
      name: 'Tesla, Inc.',
      ticker: 'TSLA',
      sector: 'Automotive',
      industry: 'Auto Manufacturers',
      exchange: 'NASDAQ',
      marketCap: '$792B',
      currentPrice: 248.50,
      priceChange: -5.12,
      priceChangePercent: -2.02,
      description:
        'Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, energy generation and storage systems, and related services in the United States, China, and internationally.',
    },
    summary:
      "Tesla's committee reached a WATCHLIST consensus following a divided deliberation. Financial fundamentals are deteriorating at the margin level, news sentiment is volatile, and the regulatory environment for FSD remains uncertain. The Energy segment and FSD optionality are real, but insufficient to overcome valuation concerns at 85x earnings. Monitor for three catalysts before upgrading: (1) automotive gross margin recovery above 20%, (2) FSD commercial approval in one US state, or (3) meaningful price correction below $200.",
    score: {
      overall: 62,
      grade: 'C+',
      label: 'Watchlist',
      dimensions: [
        { category: 'Fundamentals', score: 58, description: 'Margin compression from aggressive price cuts' },
        { category: 'Growth',       score: 71, description: 'EV market share under pressure from Chinese OEMs' },
        { category: 'Momentum',     score: 49, description: 'Underperforming the broader market' },
        { category: 'Valuation',    score: 44, description: 'P/E of 85x prices in perfection' },
        { category: 'Sentiment',    score: 66, description: 'Mixed analyst sentiment with high volatility' },
        { category: 'Risk',         score: 55, description: 'High volatility, regulatory concerns, key-person risk' },
      ],
    },
    confidence: 57,
    recommendation: {
      action: 'WATCHLIST',
      targetPrice: 260.00,
      currentPrice: 248.50,
      upsidePercent: 4.63,
      timeHorizon: '12 months',
      rationale: [
        'Full Self-Driving technology could unlock a significant robotaxi revenue stream',
        'Energy storage business growing 100%+ YoY — underappreciated second act',
        'Cybertruck ramp expected to improve ASP and margin profile in H2',
      ],
      risks: [
        'Automotive gross margin declined from 26.2% (2022) to 17.4% (2024) — structural concern',
        'BYD and Chinese EV OEMs aggressively pricing into Tesla\'s core market segments',
        'CEO distraction risk from xAI, X platform, and other ventures',
        'P/E of 85x leaves no room for execution misses',
      ],
    },
    financialAnalysis: {
      agentRecommendation: 'WATCHLIST',
      confidence: 54,
      summary:
        "Tesla's financial profile is deteriorating at the margin level. Aggressive price cuts compressed automotive gross margins from 26% to 17% in two years. While the Energy segment is a genuine bright spot growing 100%+ YoY, overall fundamentals warrant caution at 85x earnings.",
      metrics: [
        { label: 'Revenue (TTM)',       value: '$97.7B',  changePercent:  3.5,  trend: 'up'   },
        { label: 'Auto Gross Margin',   value: '17.4%',  changePercent: -8.8,  trend: 'down' },
        { label: 'EPS (TTM)',           value: '$2.92',   changePercent: -23.4, trend: 'down' },
        { label: 'Free Cash Flow',      value: '-$2.2B', changePercent: -140,  trend: 'down' },
        { label: 'P/E Ratio',           value: '85x',    changePercent: 22.4,  trend: 'down' },
        { label: 'Cash Position',       value: '$26.1B', changePercent: -12.1, trend: 'flat' },
      ],
      reasoning: [
        { point: 'Automotive gross margin collapsed from 26.2% (2022) to 17.4% (2024) — structural, not temporary', sentiment: 'negative' },
        { point: 'P/E of 85x prices in perfection — any execution miss causes outsized drawdown', sentiment: 'negative' },
        { point: 'Energy storage revenue surged 100%+ YoY — a real and undervalued second revenue pillar', sentiment: 'positive' },
        { point: 'Free cash flow turned negative due to capex-heavy Gigafactory buildout', sentiment: 'negative' },
        { point: '$26B cash position ensures no liquidity crisis in the near term', sentiment: 'neutral' },
      ],
    },
    newsAnalysis: {
      agentRecommendation: 'WATCHLIST',
      confidence: 61,
      summary:
        'News sentiment is mixed with notable volatility. FSD v12 progress creates occasional euphoria bursts, while recall announcements and CEO controversy generate persistent negative cycles. The BYD global sales leadership milestone generated significant and sustained negative coverage.',
      sentimentBreakdown: { positive: 44, negative: 41, neutral: 15, overallScore: 51 },
      topStories: [
        { title: 'FSD v12 Receives Broadly Positive Beta Reviews', source: 'Electrek', publishedAt: '4 hours ago', sentiment: 'positive', category: 'Technology', summary: 'Latest FSD version showing meaningful improvement in urban driving scenarios.' },
        { title: 'Cybertruck Issued Third Recall in 8 Months', source: 'Reuters', publishedAt: '1 day ago', sentiment: 'negative', category: 'Quality', summary: 'Quality narrative problem emerging with mainstream press coverage.' },
        { title: 'BYD Overtakes Tesla in Global EV Sales for Second Quarter Running', source: 'FT', publishedAt: '2 days ago', sentiment: 'negative', category: 'Competition', summary: 'Chinese EV giant BYD leads global pure-EV sales for second consecutive quarter.' },
        { title: 'Shanghai Gigafactory Expansion Approved by Chinese Regulators', source: 'Bloomberg', publishedAt: '3 days ago', sentiment: 'positive', category: 'Operations', summary: 'Capacity expansion positive for long-term volume and margin recovery.' },
      ],
      reasoning: [
        { point: 'FSD v12 reviews are meaningfully better than prior versions — potential regulatory catalyst', sentiment: 'positive' },
        { point: "Cybertruck recall (third in 8 months) is creating a sustained quality narrative problem", sentiment: 'negative' },
        { point: "CEO's social media activity continues to generate brand controversy measurably impacting fleet sales", sentiment: 'negative' },
        { point: 'BYD global sales leadership is a symbolic milestone generating significant negative press', sentiment: 'negative' },
      ],
    },
    riskAnalysis: {
      agentRecommendation: 'WATCHLIST',
      confidence: 58,
      summary:
        "Tesla's risk profile is elevated and multidimensional. Chinese EV competition, NHTSA scrutiny of FSD, and key-person CEO concentration all contribute to an above-average risk score. Investors should size positions conservatively relative to a diversified portfolio.",
      riskFactors: [
        { category: 'Competition',  level: 'High',     description: 'BYD, SAIC, and NIO aggressively pricing into Tesla\'s core sedan markets in China and Europe' },
        { category: 'Regulatory',   level: 'High',     description: 'NHTSA has opened 40+ investigations into Tesla — FSD commercialization timeline at risk' },
        { category: 'Key Person',   level: 'Critical', description: 'Brand, strategy, and investor sentiment unusually tied to one individual — key-person risk is material' },
        { category: 'Valuation',    level: 'High',     description: 'P/E of 85x assumes flawless execution with no room for margin misses' },
        { category: 'Debt',         level: 'Low',      description: '$26B cash position and no near-term debt maturities — no liquidity risk' },
      ],
      reasoning: [
        { point: "BYD, SAIC, and NIO are aggressively pricing into Tesla's core sedan markets in China and Europe", sentiment: 'negative' },
        { point: 'NHTSA has opened 40+ investigations into Tesla since 2021 — FSD commercialization risk is material', sentiment: 'negative' },
        { point: "Key-person risk: Tesla's brand and strategy are unusually tied to one individual", sentiment: 'negative' },
        { point: '$26B cash and no near-term debt maturities eliminate near-term liquidity risk', sentiment: 'positive' },
        { point: 'Supercharger network now adopted by Ford and GM — durable infrastructure advantage', sentiment: 'positive' },
      ],
    },
    committeeDecision: {
      finalRecommendation: 'WATCHLIST',
      confidence: 57,
      consensusSummary:
        "The committee reached a WATCHLIST consensus after a divided deliberation. Financial fundamentals are deteriorating, news sentiment is volatile, and FSD regulatory approval remains uncertain. The Energy segment growth and FSD optionality are real, but insufficient to overcome valuation at 85x earnings. The committee recommends monitoring for three specific upgrade catalysts before moving to INVEST.",
      agentVotes: [
        { agentName: 'Financial Analyst', agentId: 'financial', vote: 'WATCHLIST', confidence: 54, weight: 40 },
        { agentName: 'News Analyst',      agentId: 'news',      vote: 'WATCHLIST', confidence: 61, weight: 35 },
        { agentName: 'Risk Analyst',      agentId: 'risk',      vote: 'WATCHLIST', confidence: 58, weight: 25 },
      ],
      keyFactors: [
        'Automotive gross margin decline from 26% to 17% is the primary concern',
        'P/E of 85x requires flawless execution with no margin for error',
        'FSD regulatory approval could be transformational — but timeline is uncertain',
        'Energy storage growth (100%+ YoY) is a genuine and undervalued bright spot',
      ],
      dissent: 'News Analyst assigned a marginally higher confidence (61%) noting FSD v12 reviews are significantly better than prior versions and may accelerate regulatory approval timelines.',
      meetingDate: 'June 18, 2025',
    },
  },

  NVDA: {
    company: {
      name: 'NVIDIA Corporation',
      ticker: 'NVDA',
      sector: 'Technology',
      industry: 'Semiconductors',
      exchange: 'NASDAQ',
      marketCap: '$2.16T',
      currentPrice: 875.39,
      priceChange: 18.62,
      priceChangePercent: 2.17,
      description:
        "NVIDIA Corporation provides graphics, computing, and networking solutions. Its GPU-accelerated computing platform addresses gaming, professional visualization, data center, and automotive markets, and is the dominant infrastructure layer for AI training and inference.",
    },
    summary:
      "NVIDIA represents one of the highest-conviction INVEST opportunities in the market today. Its H100/H200 GPUs are the de-facto standard for large-scale AI training, creating a multi-year demand supercycle. Revenue grew 122% YoY last quarter and the order backlog extends well into 2026. The primary risk is valuation — at 40x forward earnings, any demand deceleration or competitive displacement would cause significant multiple compression.",
    score: {
      overall: 91,
      grade: 'A+',
      label: 'Strong Invest',
      dimensions: [
        { category: 'Fundamentals', score: 95, description: 'Record revenue growth driven by AI infrastructure demand' },
        { category: 'Growth',       score: 98, description: 'Explosive data center and AI chip revenue growth' },
        { category: 'Momentum',     score: 94, description: 'Top-performing large-cap stock in S&P 500' },
        { category: 'Valuation',    score: 62, description: 'Premium valuation requires sustained hyper-growth execution' },
        { category: 'Sentiment',    score: 97, description: 'Near-universal bullish analyst coverage — 48 buys, 2 holds' },
        { category: 'Risk',         score: 74, description: 'AI infrastructure concentration risk; AMD/Intel competitive threat' },
      ],
    },
    confidence: 88,
    recommendation: {
      action: 'INVEST',
      targetPrice: 1100.00,
      currentPrice: 875.39,
      upsidePercent: 25.66,
      timeHorizon: '12 months',
      rationale: [
        'H100/H200 GPUs are the standard for AI training — every hyperscaler is capacity-constrained',
        'Data center revenue grew 427% YoY — the fastest growth of any large-cap semiconductor company in history',
        'CUDA software moat creates enormous switching costs for the 4M+ developer ecosystem',
        'Blackwell GPU architecture (next-gen) is already heavily pre-ordered by Microsoft, Meta, and Google',
        'Gross margins of 75%+ are exceptional for a hardware company — software-like economics',
      ],
      risks: [
        'Valuation at 40x forward earnings requires perfect execution and sustained AI capex cycles',
        'AMD MI300X and Intel Gaudi 3 are gaining early traction with hyperscalers',
        'US export restrictions on advanced chips to China could remove a meaningful revenue stream',
        'Customer concentration: top 5 cloud customers represent ~50% of data center revenue',
      ],
    },
    financialAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 94,
      summary:
        "NVIDIA's financials are historically exceptional. Data center revenue of $22.6B in one quarter is unlike anything seen in the semiconductor industry. At 75%+ gross margins, the business generates software-like profitability from hardware products, creating a durable earnings compounding engine.",
      metrics: [
        { label: 'Revenue (TTM)',       value: '$79.8B',  changePercent: 122.4, trend: 'up' },
        { label: 'EPS (TTM)',           value: '$12.96',  changePercent: 289.0, trend: 'up' },
        { label: 'Gross Margin',        value: '75.1%',   changePercent:  11.2, trend: 'up' },
        { label: 'Free Cash Flow',      value: '$33.7B',  changePercent: 435.0, trend: 'up' },
        { label: 'Forward P/E',         value: '40x',     changePercent: -15.3, trend: 'flat' },
        { label: 'Revenue Growth YoY',  value: '+122%',   changePercent: 122.4, trend: 'up' },
      ],
      reasoning: [
        { point: 'Data center revenue grew 427% YoY — fastest growth of any large-cap semiconductor company in history', sentiment: 'positive' },
        { point: 'Gross margins of 75%+ are exceptional for a hardware company, reflecting CUDA ecosystem lock-in', sentiment: 'positive' },
        { point: 'Forward P/E of 40x is high but decelerates rapidly as earnings grow into valuation', sentiment: 'neutral' },
        { point: 'Free cash flow of $33.7B provides massive capital return capacity ($25B buyback announced)', sentiment: 'positive' },
      ],
    },
    newsAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 92,
      summary:
        'News sentiment is overwhelmingly positive. Every major hyperscaler announcement references NVIDIA capacity constraints. The Blackwell GPU launch is dominating the technology press with record pre-order reports from Microsoft, Meta, Amazon, and Google.',
      sentimentBreakdown: { positive: 91, negative: 5, neutral: 4, overallScore: 89 },
      topStories: [
        { title: 'NVIDIA Blackwell GPUs Fully Sold Out Through Q4 2025', source: 'Bloomberg', publishedAt: '1 hour ago', sentiment: 'positive', category: 'Products', summary: 'Next-generation GPU architecture already pre-sold to all major hyperscalers.' },
        { title: "Microsoft Triples NVIDIA GPU Order for Azure AI Infrastructure", source: 'WSJ', publishedAt: '3 hours ago', sentiment: 'positive', category: 'Enterprise', summary: 'Azure capacity expansion accelerating — another multi-billion dollar NVIDIA order.' },
        { title: 'US Expands AI Chip Export Restrictions to Additional Countries', source: 'Reuters', publishedAt: '2 days ago', sentiment: 'negative', category: 'Regulatory', summary: 'Expanded controls could limit NVIDIA\'s China data center GPU addressable market.' },
        { title: 'AMD MI300X Gains Traction with Meta for LLM Inference Workloads', source: 'The Information', publishedAt: '3 days ago', sentiment: 'negative', category: 'Competition', summary: 'AMD\'s latest GPU showing competitive performance for inference — watch this closely.' },
      ],
      reasoning: [
        { point: 'Blackwell GPU sold out through end of 2025 — supply is the only constraint on revenue', sentiment: 'positive' },
        { point: 'Every major hyperscaler is publicly disclosing multi-billion dollar NVIDIA orders', sentiment: 'positive' },
        { point: 'US export restrictions expanding — China data center market at increasing risk', sentiment: 'negative' },
        { point: 'AMD MI300X gaining early inference traction — worth monitoring as a longer-term competitive risk', sentiment: 'negative' },
      ],
    },
    riskAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 78,
      summary:
        "NVIDIA's risk profile is elevated on valuation and competitive concentration, but the moat created by the CUDA ecosystem and multi-year backlog provides meaningful time before those risks become existential. The primary risk is demand deceleration — if AI capex cycles slow, the earnings multiple would compress sharply.",
      riskFactors: [
        { category: 'Valuation',       level: 'High',   description: '40x forward P/E requires sustained hyper-growth; any deceleration causes significant multiple compression' },
        { category: 'Competition',     level: 'Medium', description: 'AMD MI300X and Intel Gaudi 3 gaining early traction for inference workloads' },
        { category: 'Regulatory',      level: 'High',   description: 'US export restrictions on advanced AI chips could remove China data center revenue (10-15% of total)' },
        { category: 'Concentration',   level: 'Medium', description: 'Top 5 cloud customers represent ~50% of data center revenue — customer concentration risk' },
        { category: 'Cyclicality',     level: 'Medium', description: 'AI infrastructure build-out could plateau faster than current projections imply' },
      ],
      reasoning: [
        { point: 'CUDA developer ecosystem (4M+ developers) creates switching costs no competitor has overcome in 15 years', sentiment: 'positive' },
        { point: 'Blackwell order backlog extending to 2026 provides multi-quarter earnings visibility', sentiment: 'positive' },
        { point: 'US export restrictions expanding — China data center market is a meaningful revenue risk', sentiment: 'negative' },
        { point: 'AMD MI300X is gaining real inference traction — the moat is not impenetrable', sentiment: 'negative' },
        { point: '40x forward P/E means any demand deceleration signal will cause a 20-30% multiple compression', sentiment: 'negative' },
      ],
    },
    committeeDecision: {
      finalRecommendation: 'INVEST',
      confidence: 88,
      consensusSummary:
        "The committee reached a high-conviction INVEST decision with an unusually strong unanimous vote. NVIDIA's combination of a 122% revenue growth rate, 75%+ gross margins, a sold-out next-generation GPU, and a 4M+ developer CUDA moat makes it the most compelling large-cap technology opportunity today. The committee acknowledges the valuation risk but views the AI infrastructure buildout as durable through at least 2026. 12-month target of $1,100 implies 26% upside.",
      agentVotes: [
        { agentName: 'Financial Analyst', agentId: 'financial', vote: 'INVEST', confidence: 94, weight: 40 },
        { agentName: 'News Analyst',      agentId: 'news',      vote: 'INVEST', confidence: 92, weight: 35 },
        { agentName: 'Risk Analyst',      agentId: 'risk',      vote: 'INVEST', confidence: 78, weight: 25 },
      ],
      keyFactors: [
        'H100/H200 GPUs are the de-facto AI training standard with no near-term substitute',
        'Blackwell GPU pre-sold out through Q4 2025 — supply is the only revenue constraint',
        'CUDA ecosystem of 4M+ developers creates durable switching costs',
        '75%+ gross margins reflect software-like economics from a hardware product',
      ],
      dissent: 'Risk Analyst noted that the 40x forward P/E and US export restriction expansion represent meaningful tail risks. Recommends limiting position to 6% of portfolio and setting a trailing stop-loss at 20% below peak.',
      meetingDate: 'June 18, 2025',
    },
  },

  DEFAULT: {
    company: {
      name: 'Unknown Company',
      ticker: 'N/A',
      sector: 'N/A',
      industry: 'N/A',
      exchange: 'N/A',
      marketCap: 'N/A',
      currentPrice: 0,
      priceChange: 0,
      priceChangePercent: 0,
      description: 'Company not found in the current research database. Showing illustrative default analysis.',
    },
    summary:
      'The committee performed a standard analysis on this security based on available data. Fundamentals are solid, sentiment is broadly constructive, and risk factors are well-understood. The committee recommends INVEST on a 12-month view with moderate conviction.',
    score: {
      overall: 76,
      grade: 'B+',
      label: 'Invest',
      dimensions: [
        { category: 'Fundamentals', score: 80, description: 'Solid balance sheet with manageable debt levels' },
        { category: 'Growth',       score: 74, description: 'Above-average revenue and earnings growth' },
        { category: 'Momentum',     score: 77, description: 'Outperforming sector over the 6-month period' },
        { category: 'Valuation',    score: 72, description: 'Fair to slightly undervalued relative to peers' },
        { category: 'Sentiment',    score: 78, description: 'Generally positive analyst and institutional coverage' },
        { category: 'Risk',         score: 75, description: 'Moderate and well-understood risk profile' },
      ],
    },
    confidence: 74,
    recommendation: {
      action: 'INVEST',
      targetPrice: 210.00,
      currentPrice: 178.25,
      upsidePercent: 17.82,
      timeHorizon: '12 months',
      rationale: [
        'Strong revenue growth trajectory supported by expanding total addressable market',
        'Management track record with consistent beat-and-raise quarters',
        'Margin expansion story intact with operating leverage kicking in',
        'Competitive moat defended by network effects and switching costs',
        'Attractive risk/reward at current valuation vs. historical ranges',
      ],
      risks: [
        'Macro sensitivity if interest rates remain elevated suppresses multiple expansion',
        'Competitive dynamics intensifying in core market segments',
        'Customer concentration in top accounts poses revenue visibility risk',
      ],
    },
    financialAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 78,
      summary:
        'Strong financial fundamentals with consistent revenue growth, expanding margins, and disciplined capital allocation. Valuation is attractive relative to the peer group, offering a favorable risk/reward on a 12-month view.',
      metrics: [
        { label: 'Revenue (TTM)',  value: '$182.4B', changePercent:  9.2, trend: 'up' },
        { label: 'EPS (TTM)',      value: '$5.82',   changePercent: 11.5, trend: 'up' },
        { label: 'Gross Margin',   value: '38.4%',   changePercent:  0.9, trend: 'up' },
        { label: 'Free Cash Flow', value: '$48.7B',  changePercent:  7.3, trend: 'up' },
        { label: 'P/E Ratio',      value: '24.3x',   changePercent: -1.8, trend: 'flat' },
        { label: 'Debt/Equity',    value: '0.88x',   changePercent: -0.05, trend: 'flat' },
      ],
      reasoning: [
        { point: 'Revenue growth of 9.2% YoY is well above the sector median of 5.8%', sentiment: 'positive' },
        { point: 'Operating margin expanded 180bps YoY as fixed-cost leverage flows to the bottom line', sentiment: 'positive' },
        { point: 'P/E of 24.3x is below the 5-year historical average of 27x — discounted entry', sentiment: 'positive' },
        { point: 'Debt/equity of 0.88x is manageable, though rising rates increase interest expense', sentiment: 'neutral' },
      ],
    },
    newsAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 72,
      summary:
        'News sentiment skews positive with recent earnings beats generating constructive analyst upgrades. Product launch reception has been favorable. Supply chain improvements are emerging as a meaningful near-term tailwind.',
      sentimentBreakdown: { positive: 74, negative: 14, neutral: 12, overallScore: 72 },
      topStories: [
        { title: 'Strong Quarterly Earnings Beat Wall Street Estimates', source: 'Bloomberg', publishedAt: '3 hours ago', sentiment: 'positive', category: 'Earnings', summary: 'Revenue and EPS exceeded consensus by 8% and 12% respectively.' },
        { title: 'Management Raises Full-Year Guidance for Second Consecutive Quarter', source: 'Reuters', publishedAt: '6 hours ago', sentiment: 'positive', category: 'Guidance', summary: 'Executive confidence in demand trajectory driving guidance upgrade.' },
        { title: 'Supply Chain Normalization Reduces Cost Pressure', source: 'WSJ', publishedAt: '1 day ago', sentiment: 'positive', category: 'Operations', summary: 'Input cost normalization expected to drive 50-80bps gross margin tailwind in H2.' },
        { title: 'Competitor Announces Major Product Refresh', source: 'CNBC', publishedAt: '2 days ago', sentiment: 'negative', category: 'Competition', summary: 'Key competitor launching refresh — potential near-term market share headwind.' },
      ],
      reasoning: [
        { point: 'Earnings beat consensus by 8% revenue and 12% EPS — largest upside surprise in 6 quarters', sentiment: 'positive' },
        { point: 'Management raised full-year guidance for the second consecutive quarter', sentiment: 'positive' },
        { point: 'Supply chain normalization expected to drive 50-80bps gross margin improvement in H2', sentiment: 'positive' },
        { point: 'Competitor product refresh could create near-term market share pressure in Q3', sentiment: 'negative' },
      ],
    },
    riskAnalysis: {
      agentRecommendation: 'INVEST',
      confidence: 71,
      summary:
        "Risk profile is moderate and well-understood. Competitive dynamics are intensifying but the company's moat is defensible. Legal exposure is limited. Debt structure is manageable with no near-term refinancing risk.",
      riskFactors: [
        { category: 'Competition',    level: 'Medium', description: 'Top competitor announced a major product refresh — near-term market share pressure likely' },
        { category: 'Legal',          level: 'Low',    description: 'No material litigation; largest pending case has <$200M at risk' },
        { category: 'Debt Maturity',  level: 'Low',    description: 'Well-laddered debt — no more than $2B due in any single year through 2027' },
        { category: 'Concentration',  level: 'Medium', description: 'Top 10 customers represent 28% of revenue — manageable but monitored' },
        { category: 'Macro',          level: 'Medium', description: 'Rate sensitivity could suppress multiple expansion if rates stay elevated' },
      ],
      reasoning: [
        { point: 'Top 3 competitor announced a major price reduction — near-term market share pressure likely', sentiment: 'negative' },
        { point: 'No material litigation exposure; largest pending case has <$200M at risk', sentiment: 'positive' },
        { point: 'Debt maturity profile is well-laddered — no more than $2B due in any single year through 2027', sentiment: 'positive' },
        { point: 'Strong network effects and switching costs protect the core market from commoditization', sentiment: 'positive' },
      ],
    },
    committeeDecision: {
      finalRecommendation: 'INVEST',
      confidence: 74,
      consensusSummary:
        "The Investment Committee unanimously recommends INVEST based on converging strong financial fundamentals, positive news momentum, and a manageable risk profile. Revenue growth materially outpaces sector peers, the P/E of 24.3x is historically attractive, and the management team has demonstrated consistent execution. The 12-month price target implies 17.8% upside with a favorable risk/reward ratio.",
      agentVotes: [
        { agentName: 'Financial Analyst', agentId: 'financial', vote: 'INVEST', confidence: 78, weight: 40 },
        { agentName: 'News Analyst',      agentId: 'news',      vote: 'INVEST', confidence: 72, weight: 35 },
        { agentName: 'Risk Analyst',      agentId: 'risk',      vote: 'INVEST', confidence: 71, weight: 25 },
      ],
      keyFactors: [
        'Revenue growth materially outpacing sector peers across multiple quarters',
        'Margin expansion intact with further operating leverage ahead',
        'Valuation below historical averages creates asymmetric upside',
        'Risk profile is moderate and well-understood by the market',
      ],
      dissent: null,
      meetingDate: 'June 18, 2025',
    },
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Gemini → ResearchResponse adapter
// Maps the flat GeminiAnalysisResult shape into the API contract shape,
// falling back field-by-field to the mock baseline where Gemini provides
// less detail (e.g. no topStories, no agentVotes).
// ────────────────────────────────────────────────────────────────────────────

function mergeGeminiResult(
  gemini: GeminiAnalysisResult,
  mockBase: Omit<ResearchResponse, 'meta'>,
): Omit<ResearchResponse, 'meta'> & { pros: string[]; cons: string[] } {
  // ── company: overlay Gemini name/ticker/sector/description over mock baseline
  const company: CompanyInfo = {
    ...mockBase.company,
    name:        gemini.company.name        || mockBase.company.name,
    ticker:      gemini.company.ticker      || mockBase.company.ticker,
    sector:      gemini.company.sector      || mockBase.company.sector,
    description: gemini.company.description || mockBase.company.description,
  };

  // ── score
  const score: ScoreData = {
    overall:    gemini.score.overall,
    grade:      gemini.score.grade,
    label:      gemini.score.label,
    dimensions: gemini.score.dimensions.map((d) => ({
      category:    d.category,
      score:       d.score,
      description: d.description,
    })),
  };

  // ── recommendation: Gemini provides action/rationale/risks/timeHorizon;
  //    keep mock targetPrice/currentPrice/upsidePercent (Gemini has no live prices)
  const recommendation: RecommendationData = {
    action:       gemini.recommendation.action,
    targetPrice:  mockBase.recommendation.targetPrice,
    currentPrice: mockBase.recommendation.currentPrice,
    upsidePercent: mockBase.recommendation.upsidePercent,
    timeHorizon:  gemini.recommendation.timeHorizon || mockBase.recommendation.timeHorizon,
    rationale:    gemini.recommendation.rationale.length
      ? gemini.recommendation.rationale
      : mockBase.recommendation.rationale,
    risks:        gemini.recommendation.risks.length
      ? gemini.recommendation.risks
      : mockBase.recommendation.risks,
  };

  // ── financialAnalysis: map Gemini keyMetrics → FinancialMetric[].
  //    changePercent is not provided by Gemini, so we keep mock metrics as fallback
  //    but replace summary, agentRecommendation, confidence, and reasoning.
  const financialAnalysis: FinancialAnalysis = {
    agentRecommendation: gemini.financialAnalysis.agentRecommendation,
    confidence:          gemini.financialAnalysis.confidence,
    summary:             gemini.financialAnalysis.summary,
    metrics: gemini.financialAnalysis.keyMetrics.length
      ? gemini.financialAnalysis.keyMetrics.map((m) => ({
          label:         m.label,
          value:         m.value,
          changePercent: 0,   // Gemini does not supply live change %; preserve as neutral
          trend:         m.trend,
        }))
      : mockBase.financialAnalysis.metrics,
    reasoning: gemini.financialAnalysis.reasoning,
  };

  // ── newsAnalysis: Gemini provides sentiment + reasoning but no live topStories
  const newsAnalysis: NewsAnalysis = {
    agentRecommendation: gemini.newsAnalysis.agentRecommendation,
    confidence:          gemini.newsAnalysis.confidence,
    summary:             gemini.newsAnalysis.summary,
    sentimentBreakdown:  gemini.newsAnalysis.sentimentBreakdown,
    topStories:          mockBase.newsAnalysis.topStories, // keep curated mock stories
    reasoning:           gemini.newsAnalysis.reasoning,
  };

  // ── riskAnalysis
  const riskAnalysis: RiskAnalysis = {
    agentRecommendation: gemini.riskAnalysis.agentRecommendation,
    confidence:          gemini.riskAnalysis.confidence,
    summary:             gemini.riskAnalysis.summary,
    riskFactors:         gemini.riskAnalysis.riskFactors,
    reasoning:           gemini.riskAnalysis.reasoning,
  };

  // ── committeeDecision: synthesize from Gemini agent recommendations
  const committeeDecision: CommitteeDecision = {
    finalRecommendation: gemini.recommendation.action,
    confidence:          gemini.confidence,
    consensusSummary:    gemini.summary,
    agentVotes: [
      {
        agentName: 'Financial Analyst',
        agentId:   'financial',
        vote:      gemini.financialAnalysis.agentRecommendation,
        confidence: gemini.financialAnalysis.confidence,
        weight:    40,
      },
      {
        agentName: 'News Analyst',
        agentId:   'news',
        vote:      gemini.newsAnalysis.agentRecommendation,
        confidence: gemini.newsAnalysis.confidence,
        weight:    35,
      },
      {
        agentName: 'Risk Analyst',
        agentId:   'risk',
        vote:      gemini.riskAnalysis.agentRecommendation,
        confidence: gemini.riskAnalysis.confidence,
        weight:    25,
      },
    ],
    keyFactors:  gemini.pros.slice(0, 4),
    dissent:     null,
    meetingDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  };

  return {
    company,
    summary:            gemini.summary,
    score,
    confidence:         gemini.confidence,
    recommendation,
    financialAnalysis,
    newsAnalysis,
    riskAnalysis,
    committeeDecision,
    pros:               gemini.pros,
    cons:               gemini.cons,
  };
}

// ────────────────────────────────────────────────────────────────────────────
// Route Handler — POST /api/research
// ────────────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  const requestId = randomUUID();
  const startTime = Date.now();

  try {
    // ── 1. Parse request body ───────────────────────────────────────────────
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse(
        'Invalid JSON in request body',
        'INVALID_JSON',
        400,
        requestId,
        'Ensure the Content-Type header is application/json and the body is valid JSON.',
      );
    }

    // ── 2. Validate shape ───────────────────────────────────────────────────
    if (typeof body !== 'object' || body === null) {
      return errorResponse(
        'Request body must be a JSON object',
        'INVALID_BODY_TYPE',
        400,
        requestId,
      );
    }

    const { company } = body as Record<string, unknown>;

    if (company === undefined || company === null) {
      return errorResponse(
        'Missing required field: company',
        'MISSING_FIELD',
        400,
        requestId,
        'Provide a "company" field with a company name or ticker symbol, e.g. { "company": "Tesla" }.',
      );
    }

    if (typeof company !== 'string') {
      return errorResponse(
        'Field "company" must be a string',
        'INVALID_FIELD_TYPE',
        400,
        requestId,
        `Received type "${typeof company}" — expected string.`,
      );
    }

    const companyInput = company.trim();

    if (companyInput.length === 0) {
      return errorResponse(
        'Field "company" must not be empty',
        'EMPTY_FIELD',
        400,
        requestId,
      );
    }

    if (companyInput.length > 200) {
      return errorResponse(
        'Field "company" exceeds the maximum length of 200 characters',
        'FIELD_TOO_LONG',
        400,
        requestId,
      );
    }

    // ── 3. Resolve mock baseline (always needed as fallback) ────────────────
    const ticker   = resolveCompany(companyInput);
    const mockBase = MOCK_DB[ticker];

    if (!mockBase) {
      return errorResponse(
        'Company not found',
        'COMPANY_NOT_FOUND',
        404,
        requestId,
        `No research data found for "${companyInput}". Try a different name or ticker symbol.`,
      );
    }

    // ── 4 & 5. Tavily + Gemini pipeline with a hard 45s overall deadline ──────
    // Promise.race ensures we always respond within Vercel's 60s maxDuration
    // even when external APIs are slow or hang completely.
    let tavilyResult: TavilyResearchResult | undefined;
    let tavilyError:  string | undefined;
    let dataSource:   'gemini' | 'mock' = 'mock';
    let geminiError:  string | undefined;
    let mergedData: Omit<ResearchResponse, 'meta'> & { pros?: string[]; cons?: string[] } = mockBase;

    const PIPELINE_DEADLINE_MS = 45_000; // 45s — leaves 15s headroom for maxDuration=60

    await Promise.race([
      // ── Race A: real pipeline ─────────────────────────────────────────────
      (async () => {
        // Step 4: Tavily search
        try {
          tavilyResult = await searchCompanyResearch(companyInput);
          console.info(
            `[/api/research] Tavily search succeeded for "${companyInput}" ` +
            `(${tavilyResult.allSources.length} sources, requestId=${requestId})`,
          );
        } catch (err) {
          tavilyError = err instanceof TavilyError
            ? `${err.code}: ${err.message}`
            : err instanceof Error ? err.message : 'Unknown Tavily error';
          console.warn(
            `[/api/research] Tavily unavailable for "${companyInput}" — proceeding without context. ` +
            `Reason: ${tavilyError} (requestId=${requestId})`,
          );
        }

        // Step 5: AI analysis grounded in Tavily context
        try {
          const geminiResult = await generateInvestmentAnalysis({
            company:         companyInput,
            researchContext: tavilyResult?.fullContext,
          });
          mergedData = mergeGeminiResult(geminiResult, mockBase);
          dataSource = 'gemini';
          console.info(
            `[/api/research] Gemini analysis succeeded for "${companyInput}" ` +
            `(tavily=${tavilyResult ? 'yes' : 'no'}, requestId=${requestId})`,
          );
        } catch (err) {
          dataSource  = 'mock';
          geminiError = err instanceof GeminiError
            ? `${err.code}: ${err.message}`
            : err instanceof Error ? err.message : 'Unknown Gemini error';
          console.warn(
            `[/api/research] Gemini unavailable for "${companyInput}" — falling back to mock. ` +
            `Reason: ${geminiError} (requestId=${requestId})`,
          );
        }
      })(),

      // ── Race B: 45s hard deadline ─────────────────────────────────────────
      new Promise<void>((resolve) => {
        setTimeout(() => {
          console.warn(
            `[/api/research] Pipeline deadline (${PIPELINE_DEADLINE_MS}ms) reached for ` +
            `"${companyInput}" — returning ${dataSource} data (requestId=${requestId})`,
          );
          resolve();
        }, PIPELINE_DEADLINE_MS);
      }),
    ]);

    // ── 6. Build and return response ────────────────────────────────────────
    const processingTimeMs = Date.now() - startTime;

    const { pros, cons, ...coreData } = mergedData as typeof mergedData & { pros?: string[]; cons?: string[] };

    const response = {
      ...coreData,
      meta: {
        requestId,
        processedAt:      new Date().toISOString(),
        processingTimeMs,
        dataSource,
        version:          '1.0.0',
        // Tavily sources — included whenever search succeeded (even if Gemini failed)
        ...(tavilyResult?.allSources.length
          ? { sources: tavilyResult.allSources }
          : {}),
        // Gemini extras — only when Gemini succeeded
        ...(pros  ? { pros }  : {}),
        ...(cons  ? { cons }  : {}),
        // Always include error details so client can detect fallback state
        ...(tavilyError  ? { tavilyError  } : {}),
        ...(geminiError  ? { geminiError  } : {}),
        // Extra debug in development
        ...(process.env.NODE_ENV === 'development' ? { requestId } : {}),
      },
    };

    return NextResponse.json(response, { status: 200 });

  } catch (err) {
    // ── 6. Catch-all for unexpected errors ──────────────────────────────────
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    console.error(`[/api/research] Unhandled error (requestId=${requestId}):`, err);

    return errorResponse(
      'Internal server error',
      'INTERNAL_SERVER_ERROR',
      500,
      requestId,
      process.env.NODE_ENV === 'development' ? message : undefined,
    );
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Reject unsupported methods
// ────────────────────────────────────────────────────────────────────────────

export async function GET(): Promise<NextResponse> {
  return errorResponse(
    'Method Not Allowed — use POST',
    'METHOD_NOT_ALLOWED',
    405,
    randomUUID(),
    'This endpoint only accepts POST requests. Send a JSON body: { "company": "Tesla" }.',
  );
}
