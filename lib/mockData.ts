import {
  Company,
  FinancialMetric,
  NewsItem,
  OverallScore,
  Recommendation,
  CommitteeData,
  SearchResult,
  AgentAnalysis,
  CommitteeDecision,
} from '@/types';

export const featuredCompanies: SearchResult[] = [
  { ticker: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 189.84, change: 2.34, changePercent: 1.25 },
  { ticker: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', price: 378.61, change: -1.22, changePercent: -0.32 },
  { ticker: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', price: 141.16, change: 3.07, changePercent: 2.22 },
  { ticker: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Cyclical', price: 178.25, change: 0.85, changePercent: 0.48 },
  { ticker: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology', price: 875.39, change: 18.62, changePercent: 2.17 },
  { ticker: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', price: 248.50, change: -5.12, changePercent: -2.02 },
];

export const searchSuggestions: SearchResult[] = [
  ...featuredCompanies,
  { ticker: 'META', name: 'Meta Platforms Inc.', sector: 'Technology', price: 485.20, change: 7.40, changePercent: 1.55 },
  { ticker: 'NFLX', name: 'Netflix Inc.', sector: 'Communication Services', price: 628.40, change: -3.20, changePercent: -0.51 },
  { ticker: 'AMD', name: 'Advanced Micro Devices', sector: 'Technology', price: 165.88, change: 4.12, changePercent: 2.55 },
  { ticker: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financial Services', price: 198.30, change: 1.05, changePercent: 0.53 },
];

export const mockCompanies: Record<string, Company> = {
  AAPL: {
    ticker: 'AAPL', name: 'Apple Inc.', sector: 'Technology', industry: 'Consumer Electronics',
    exchange: 'NASDAQ', logo: 'https://logo.clearbit.com/apple.com',
    price: 189.84, change: 2.34, changePercent: 1.25, marketCap: '$2.94T',
    description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The company serves consumers, small and mid-sized businesses, and the education, enterprise, and government markets.',
  },
  MSFT: {
    ticker: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', industry: 'Software—Infrastructure',
    exchange: 'NASDAQ', logo: 'https://logo.clearbit.com/microsoft.com',
    price: 378.61, change: -1.22, changePercent: -0.32, marketCap: '$2.81T',
    description: 'Microsoft Corporation develops and supports software, services, devices, and solutions worldwide. It operates through Productivity and Business Processes, Intelligent Cloud, and More Personal Computing segments.',
  },
  GOOGL: {
    ticker: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', industry: 'Internet Content & Information',
    exchange: 'NASDAQ', logo: 'https://logo.clearbit.com/google.com',
    price: 141.16, change: 3.07, changePercent: 2.22, marketCap: '$1.76T',
    description: 'Alphabet Inc. provides various products and platforms including Google Search, YouTube, Google Cloud, and Other Bets across the United States and internationally.',
  },
  NVDA: {
    ticker: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', industry: 'Semiconductors',
    exchange: 'NASDAQ', logo: 'https://logo.clearbit.com/nvidia.com',
    price: 875.39, change: 18.62, changePercent: 2.17, marketCap: '$2.16T',
    description: 'NVIDIA Corporation provides graphics, computing and networking solutions. Its GPU-accelerated computing platform addresses markets including gaming, professional visualization, data center, and automotive.',
  },
  TSLA: {
    ticker: 'TSLA', name: 'Tesla, Inc.', sector: 'Automotive', industry: 'Auto Manufacturers',
    exchange: 'NASDAQ', logo: 'https://logo.clearbit.com/tesla.com',
    price: 248.50, change: -5.12, changePercent: -2.02, marketCap: '$792B',
    description: 'Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, energy generation and storage systems, and related services in the United States, China, and internationally.',
  },
  AMZN: {
    ticker: 'AMZN', name: 'Amazon.com, Inc.', sector: 'Consumer Cyclical', industry: 'Internet Retail',
    exchange: 'NASDAQ', logo: 'https://logo.clearbit.com/amazon.com',
    price: 178.25, change: 0.85, changePercent: 0.48, marketCap: '$1.87T',
    description: 'Amazon.com, Inc. engages in retail sale of consumer products, advertising, and subscription services. It operates through North America, International, and Amazon Web Services segments.',
  },
};

export const getFinancialMetrics = (ticker: string): FinancialMetric[] => {
  const data: Record<string, FinancialMetric[]> = {
    AAPL: [
      { label: 'Revenue (TTM)', value: '$394.3B', change: 2.8, changeLabel: 'vs last year', icon: '💰', color: '#6366f1' },
      { label: 'EPS (TTM)', value: '$6.43', change: 12.4, changeLabel: 'vs last year', icon: '📈', color: '#8b5cf6' },
      { label: 'P/E Ratio', value: '29.5x', change: -3.2, changeLabel: 'vs sector avg', icon: '⚖️', color: '#06b6d4' },
      { label: 'Free Cash Flow', value: '$99.1B', change: 8.1, changeLabel: 'vs last year', icon: '🏦', color: '#10b981' },
      { label: 'Gross Margin', value: '45.2%', change: 1.4, changeLabel: 'vs last year', icon: '📊', color: '#f59e0b' },
      { label: 'Debt/Equity', value: '1.73', change: -0.12, changeLabel: 'vs last year', icon: '🔗', color: '#ef4444' },
    ],
    MSFT: [
      { label: 'Revenue (TTM)', value: '$225.6B', change: 15.7, changeLabel: 'vs last year', icon: '💰', color: '#6366f1' },
      { label: 'EPS (TTM)', value: '$11.45', change: 20.1, changeLabel: 'vs last year', icon: '📈', color: '#8b5cf6' },
      { label: 'P/E Ratio', value: '33.1x', change: 2.5, changeLabel: 'vs sector avg', icon: '⚖️', color: '#06b6d4' },
      { label: 'Free Cash Flow', value: '$63.2B', change: 18.3, changeLabel: 'vs last year', icon: '🏦', color: '#10b981' },
      { label: 'Gross Margin', value: '69.8%', change: 2.1, changeLabel: 'vs last year', icon: '📊', color: '#f59e0b' },
      { label: 'Debt/Equity', value: '0.35', change: -0.08, changeLabel: 'vs last year', icon: '🔗', color: '#ef4444' },
    ],
    DEFAULT: [
      { label: 'Revenue (TTM)', value: '$182.4B', change: 9.2, changeLabel: 'vs last year', icon: '💰', color: '#6366f1' },
      { label: 'EPS (TTM)', value: '$5.82', change: 11.5, changeLabel: 'vs last year', icon: '📈', color: '#8b5cf6' },
      { label: 'P/E Ratio', value: '24.3x', change: -1.8, changeLabel: 'vs sector avg', icon: '⚖️', color: '#06b6d4' },
      { label: 'Free Cash Flow', value: '$48.7B', change: 7.3, changeLabel: 'vs last year', icon: '🏦', color: '#10b981' },
      { label: 'Gross Margin', value: '38.4%', change: 0.9, changeLabel: 'vs last year', icon: '📊', color: '#f59e0b' },
      { label: 'Debt/Equity', value: '0.88', change: -0.05, changeLabel: 'vs last year', icon: '🔗', color: '#ef4444' },
    ],
  };
  return data[ticker] ?? data.DEFAULT;
};

export const getNewsItems = (ticker: string): NewsItem[] => {
  const newsMap: Record<string, NewsItem[]> = {
    AAPL: [
      { id: '1', title: 'Apple Vision Pro Sales Exceed Analyst Expectations in Q1', source: 'Bloomberg', publishedAt: '2 hours ago', sentiment: 'positive', summary: "Apple's spatial computing headset has seen stronger-than-anticipated demand, with enterprise customers driving adoption across healthcare and education verticals.", url: '#', category: 'Products' },
      { id: '2', title: 'Apple Expands AI Features Across Entire Device Lineup', source: 'Reuters', publishedAt: '5 hours ago', sentiment: 'positive', summary: 'The Cupertino tech giant announced new on-device AI capabilities integrated directly into iOS, macOS, and iPadOS, positioning Apple Intelligence as a key differentiator.', url: '#', category: 'AI' },
      { id: '3', title: 'DOJ Antitrust Probe Casts Shadow Over App Store Revenue', source: 'WSJ', publishedAt: '1 day ago', sentiment: 'negative', summary: "Federal regulators are intensifying scrutiny of Apple's App Store policies and 30% commission structure, potentially threatening a key high-margin revenue stream.", url: '#', category: 'Regulatory' },
      { id: '4', title: 'iPhone 16 Pre-Orders Up 12% vs iPhone 15 Launch', source: 'CNBC', publishedAt: '2 days ago', sentiment: 'positive', summary: 'Early data from supply chain analysts suggests the upcoming iPhone cycle could be the strongest in three years, fueled by AI feature upgrades.', url: '#', category: 'Sales' },
      { id: '5', title: 'Apple Services Revenue Hits Record $24.2B Quarterly High', source: 'Financial Times', publishedAt: '3 days ago', sentiment: 'positive', summary: 'Services segment continues to power margin expansion with Apple TV+, iCloud, and Apple Card all posting record subscriber numbers.', url: '#', category: 'Earnings' },
    ],
    DEFAULT: [
      { id: '1', title: 'Strong Quarterly Earnings Beat Wall Street Estimates', source: 'Bloomberg', publishedAt: '3 hours ago', sentiment: 'positive', summary: 'The company reported revenue and EPS above consensus estimates, driven by strong demand in core business segments and operational efficiency improvements.', url: '#', category: 'Earnings' },
      { id: '2', title: 'Management Raises Full-Year Guidance Amid Macro Tailwinds', source: 'Reuters', publishedAt: '6 hours ago', sentiment: 'positive', summary: 'Executive leadership expressed confidence in demand trajectory, boosting full-year revenue and earnings guidance above prior expectations.', url: '#', category: 'Guidance' },
      { id: '3', title: 'Supply Chain Disruptions May Impact Near-Term Margins', source: 'WSJ', publishedAt: '1 day ago', sentiment: 'negative', summary: 'Global supply chain constraints and rising input costs could pressure gross margins in the near term, analysts warned following supplier commentary.', url: '#', category: 'Operations' },
      { id: '4', title: 'New Product Launch Drives Market Share Gains', source: 'CNBC', publishedAt: '2 days ago', sentiment: 'positive', summary: 'The latest product line has been well-received by consumers and enterprises, with early channel checks indicating above-average sell-through rates.', url: '#', category: 'Products' },
      { id: '5', title: 'Institutional Ownership Increases as Hedge Funds Pile In', source: "Barron's", publishedAt: '3 days ago', sentiment: 'neutral', summary: 'SEC filings reveal several major hedge funds increased their positions in recent weeks, while one large investor trimmed exposure.', url: '#', category: 'Investors' },
    ],
  };
  return newsMap[ticker] ?? newsMap.DEFAULT;
};

export const getOverallScore = (ticker: string): OverallScore => {
  const scores: Record<string, OverallScore> = {
    AAPL: {
      value: 84, grade: 'A', label: 'Strong Invest',
      scores: [
        { category: 'Fundamentals', score: 88, maxScore: 100, color: '#6366f1', description: 'Exceptional balance sheet and cash generation' },
        { category: 'Growth', score: 76, maxScore: 100, color: '#8b5cf6', description: 'Solid growth across services and hardware' },
        { category: 'Momentum', score: 82, maxScore: 100, color: '#06b6d4', description: 'Strong price action relative to peers' },
        { category: 'Valuation', score: 71, maxScore: 100, color: '#10b981', description: 'Slight premium vs sector but justified' },
        { category: 'Sentiment', score: 90, maxScore: 100, color: '#f59e0b', description: 'Highly positive analyst and retail sentiment' },
        { category: 'Risk', score: 85, maxScore: 100, color: '#ef4444', description: 'Low volatility, strong moat' },
      ],
    },
    NVDA: {
      value: 91, grade: 'A+', label: 'Strong Invest',
      scores: [
        { category: 'Fundamentals', score: 95, maxScore: 100, color: '#6366f1', description: 'Record revenue growth driven by AI demand' },
        { category: 'Growth', score: 98, maxScore: 100, color: '#8b5cf6', description: 'Explosive data center and AI chip growth' },
        { category: 'Momentum', score: 94, maxScore: 100, color: '#06b6d4', description: 'Top-performing stock in S&P 500' },
        { category: 'Valuation', score: 62, maxScore: 100, color: '#10b981', description: 'Premium valuation warrants monitoring' },
        { category: 'Sentiment', score: 97, maxScore: 100, color: '#f59e0b', description: 'Near-universal bullish analyst coverage' },
        { category: 'Risk', score: 74, maxScore: 100, color: '#ef4444', description: 'Concentration risk in AI/data center' },
      ],
    },
    TSLA: {
      value: 62, grade: 'C+', label: 'Watchlist',
      scores: [
        { category: 'Fundamentals', score: 58, maxScore: 100, color: '#6366f1', description: 'Margin compression from price cuts' },
        { category: 'Growth', score: 71, maxScore: 100, color: '#8b5cf6', description: 'EV market share under pressure' },
        { category: 'Momentum', score: 49, maxScore: 100, color: '#06b6d4', description: 'Underperforming broader market' },
        { category: 'Valuation', score: 44, maxScore: 100, color: '#10b981', description: 'Still trades at significant premium' },
        { category: 'Sentiment', score: 66, maxScore: 100, color: '#f59e0b', description: 'Mixed analyst sentiment' },
        { category: 'Risk', score: 55, maxScore: 100, color: '#ef4444', description: 'High volatility, regulatory concerns' },
      ],
    },
    DEFAULT: {
      value: 76, grade: 'B+', label: 'Invest',
      scores: [
        { category: 'Fundamentals', score: 80, maxScore: 100, color: '#6366f1', description: 'Solid balance sheet with manageable debt' },
        { category: 'Growth', score: 74, maxScore: 100, color: '#8b5cf6', description: 'Above-average revenue and earnings growth' },
        { category: 'Momentum', score: 77, maxScore: 100, color: '#06b6d4', description: 'Outperforming sector over 6-month period' },
        { category: 'Valuation', score: 72, maxScore: 100, color: '#10b981', description: 'Fair to slightly undervalued vs peers' },
        { category: 'Sentiment', score: 78, maxScore: 100, color: '#f59e0b', description: 'Generally positive analyst coverage' },
        { category: 'Risk', score: 75, maxScore: 100, color: '#ef4444', description: 'Moderate risk profile' },
      ],
    },
  };
  return scores[ticker] ?? scores.DEFAULT;
};

export const getRecommendation = (ticker: string): Recommendation => {
  const recs: Record<string, Recommendation> = {
    AAPL: {
      action: 'INVEST', targetPrice: 225.00, currentPrice: 189.84, upside: 18.52, timeHorizon: '12 months', confidence: 82,
      rationale: [
        'Apple Intelligence AI features create a compelling upgrade cycle catalyst for the iPhone 16 series',
        'Services segment delivering record margins and accelerating subscriber growth globally',
        'Vision Pro spatial computing establishes Apple in an entirely new product category',
        'Share buyback program of $110B signals management confidence in long-term value',
        'Strong ecosystem lock-in with 2B+ active devices driving recurring revenue',
      ],
      risks: [
        'China market slowdown could weigh on ~18% revenue exposure in the region',
        'Regulatory headwinds around App Store practices in EU and US jurisdictions',
        'Smartphone market saturation limiting hardware unit growth ceiling',
      ],
    },
    TSLA: {
      action: 'WATCHLIST', targetPrice: 260.00, currentPrice: 248.50, upside: 4.63, timeHorizon: '12 months', confidence: 58,
      rationale: [
        'Full Self-Driving technology could unlock a significant robotaxi revenue stream',
        'Energy storage business growing rapidly as a second major revenue pillar',
        'Cybertruck ramp expected to improve ASP and margin profile in H2',
      ],
      risks: [
        'Aggressive price cuts have materially eroded automotive gross margins',
        'Intensifying Chinese EV competition from BYD and emerging domestic brands',
        'CEO distraction risk from multiple other ventures including xAI and X platform',
        'Premium valuation leaves little room for execution misses',
      ],
    },
    DEFAULT: {
      action: 'INVEST', targetPrice: 210.00, currentPrice: 178.25, upside: 17.82, timeHorizon: '12 months', confidence: 74,
      rationale: [
        'Strong revenue growth trajectory supported by expanding total addressable market',
        'Management execution track record with consistent beat-and-raise quarters',
        'Margin expansion story remains intact with operating leverage kicking in',
        'Competitive moat defended by network effects and switching costs',
        'Attractive risk/reward at current valuation levels vs. historical ranges',
      ],
      risks: [
        'Macro sensitivity if interest rates remain elevated suppresses multiple expansion',
        'Competitive dynamics intensifying in core market segments',
        'Customer concentration in top accounts poses revenue visibility risk',
      ],
    },
  };
  return recs[ticker] ?? recs.DEFAULT;
};

// ── AI Agent Mock Data ─────────────────────────────────────────────────────

export const getAgentAnalyses = (ticker: string): AgentAnalysis[] => {
  const data: Record<string, AgentAnalysis[]> = {
    AAPL: [
      {
        agentId: 'financial',
        agentName: 'Financial Analyst',
        agentRole: 'Revenue · Profitability · Valuation',
        icon: '📊',
        gradientFrom: '#6366f1',
        gradientTo: '#8b5cf6',
        recommendation: 'INVEST',
        confidence: 88,
        summary: 'Apple demonstrates exceptional financial health with record Services margins offsetting hardware cyclicality. The $99B free cash flow engine and $110B buyback program signal deep management conviction.',
        reasoning: [
          { point: 'Services revenue hit a record $24.2B in the last quarter, up 14% YoY with 70%+ gross margins', sentiment: 'positive' },
          { point: 'Free cash flow of $99.1B provides fortress-level capital return capacity', sentiment: 'positive' },
          { point: 'P/E of 29.5x is modest relative to historical range of 25–35x for Apple quality', sentiment: 'positive' },
          { point: 'Hardware revenue declined 3% in Greater China — a segment worth monitoring closely', sentiment: 'negative' },
          { point: 'Debt/equity of 1.73 is elevated, though entirely manageable given cash generation', sentiment: 'neutral' },
        ],
        metrics: [
          { label: 'Revenue Growth', value: '+2.8% YoY', trend: 'up' },
          { label: 'Services Margin', value: '70.8%', trend: 'up' },
          { label: 'Free Cash Flow', value: '$99.1B', trend: 'up' },
          { label: 'P/E Ratio', value: '29.5x', trend: 'flat' },
        ],
        processingTime: '1.2s',
      },
      {
        agentId: 'news',
        agentName: 'News Analyst',
        agentRole: 'Latest News · Market Sentiment · Product Launches',
        icon: '📰',
        gradientFrom: '#06b6d4',
        gradientTo: '#0ea5e9',
        recommendation: 'INVEST',
        confidence: 84,
        summary: 'News flow is decisively bullish. The Apple Intelligence rollout is generating substantial media coverage and consumer excitement, while Vision Pro enterprise traction stories are emerging across healthcare and education verticals.',
        reasoning: [
          { point: 'iPhone 16 pre-order data is tracking 12% ahead of iPhone 15 launch, signaling strong upgrade cycle demand', sentiment: 'positive' },
          { point: 'Apple Intelligence coverage dominated tech media for 3 consecutive weeks — rare sustained attention', sentiment: 'positive' },
          { point: 'Vision Pro is gaining serious enterprise traction in surgery planning, education, and design', sentiment: 'positive' },
          { point: 'DOJ antitrust probe narrative is intensifying — App Store at risk could impact 15% of Services revenue', sentiment: 'negative' },
          { point: 'EU Digital Markets Act compliance costs will create near-term margin headwind of ~50bps', sentiment: 'negative' },
        ],
        metrics: [
          { label: 'Sentiment Score', value: '76/100', trend: 'up' },
          { label: 'Positive Articles', value: '82%', trend: 'up' },
          { label: 'Media Velocity', value: 'High', trend: 'up' },
          { label: 'Regulatory Risk', value: 'Elevated', trend: 'down' },
        ],
        processingTime: '0.9s',
      },
      {
        agentId: 'risk',
        agentName: 'Risk Analyst',
        agentRole: 'Competition · Legal Risks · Debt Risks',
        icon: '🛡️',
        gradientFrom: '#f59e0b',
        gradientTo: '#ef4444',
        recommendation: 'INVEST',
        confidence: 79,
        summary: 'Risk profile is well-managed but not without meaningful exposure. China concentration, App Store regulatory pressure, and Android competition represent real headwinds. However, the 2B+ device ecosystem moat provides durable insulation.',
        reasoning: [
          { point: "Apple's 18% revenue exposure to Greater China creates geopolitical concentration risk in a deteriorating trade environment", sentiment: 'negative' },
          { point: 'App Store faces simultaneous regulatory attacks from DOJ, EU DMA, and potential UK CMA action — worst-case impact ~$8B/year', sentiment: 'negative' },
          { point: 'Samsung and emerging Chinese OEMs (Huawei Mate series) are competitive threats in premium Android segment', sentiment: 'negative' },
          { point: 'Balance sheet liquidity of $162B cash equivalents provides massive buffer against any near-term stress', sentiment: 'positive' },
          { point: "No single customer exceeds 5% of revenue — diversified revenue base minimizes concentration risk", sentiment: 'positive' },
          { point: 'iPhone switching cost remains highest in industry at ~$1,500 effective switching cost per user', sentiment: 'positive' },
        ],
        metrics: [
          { label: 'China Exposure', value: '18%', trend: 'down' },
          { label: 'Legal Risk Score', value: 'Medium', trend: 'down' },
          { label: 'Debt/Equity', value: '1.73x', trend: 'flat' },
          { label: 'Cash Buffer', value: '$162B', trend: 'up' },
        ],
        processingTime: '1.5s',
      },
    ],
    TSLA: [
      {
        agentId: 'financial',
        agentName: 'Financial Analyst',
        agentRole: 'Revenue · Profitability · Valuation',
        icon: '📊',
        gradientFrom: '#6366f1',
        gradientTo: '#8b5cf6',
        recommendation: 'WATCHLIST',
        confidence: 54,
        summary: 'Tesla\'s financial profile is deteriorating at the margin level. Aggressive price cuts have compressed automotive gross margins from 26% to 17% in two years. While the Energy segment is a bright spot, overall fundamentals warrant caution at current valuations.',
        reasoning: [
          { point: 'Automotive gross margin collapsed from 26.2% (2022) to 17.4% (2024) — a structural concern not a temporary blip', sentiment: 'negative' },
          { point: 'P/E ratio of 85x prices in perfection; any execution miss causes outsized drawdown', sentiment: 'negative' },
          { point: 'Energy storage revenue surged 100%+ YoY — this emerging segment is real and underappreciated', sentiment: 'positive' },
          { point: 'Free cash flow turned negative in recent quarters due to capex-heavy Gigafactory buildout', sentiment: 'negative' },
          { point: 'Balance sheet remains solid with $26B cash — financial distress risk is low', sentiment: 'neutral' },
        ],
        metrics: [
          { label: 'Auto Gross Margin', value: '17.4%', trend: 'down' },
          { label: 'Revenue Growth', value: '+3.5% YoY', trend: 'down' },
          { label: 'P/E Ratio', value: '85x', trend: 'down' },
          { label: 'Cash Position', value: '$26B', trend: 'flat' },
        ],
        processingTime: '1.1s',
      },
      {
        agentId: 'news',
        agentName: 'News Analyst',
        agentRole: 'Latest News · Market Sentiment · Product Launches',
        icon: '📰',
        gradientFrom: '#06b6d4',
        gradientTo: '#0ea5e9',
        recommendation: 'WATCHLIST',
        confidence: 61,
        summary: 'News sentiment is mixed with notable volatility. FSD progress creates occasional euphoria, while recall announcements, price cut news, and CEO controversy generate persistent negative cycles. The Cybertruck narrative has shifted from hype to execution scrutiny.',
        reasoning: [
          { point: 'FSD v12 receiving broadly positive reviews from beta users — potential robotaxi catalyst if regulatory approved', sentiment: 'positive' },
          { point: 'Cybertruck recall (third in 8 months) is creating a quality narrative problem with mainstream press', sentiment: 'negative' },
          { point: "CEO's social media activity continues to generate brand controversy — measurable impact on fleet/corporate sales", sentiment: 'negative' },
          { point: 'Shanghai Gigafactory expansion news is positive for long-term capacity and margin recovery', sentiment: 'positive' },
          { point: 'BYD overtook Tesla in global EV sales — a symbolic milestone generating significant negative coverage', sentiment: 'negative' },
        ],
        metrics: [
          { label: 'Sentiment Score', value: '51/100', trend: 'down' },
          { label: 'Positive Articles', value: '44%', trend: 'down' },
          { label: 'FSD Progress', value: 'Advancing', trend: 'up' },
          { label: 'Brand Risk', value: 'Elevated', trend: 'down' },
        ],
        processingTime: '0.8s',
      },
      {
        agentId: 'risk',
        agentName: 'Risk Analyst',
        agentRole: 'Competition · Legal Risks · Debt Risks',
        icon: '🛡️',
        gradientFrom: '#f59e0b',
        gradientTo: '#ef4444',
        recommendation: 'WATCHLIST',
        confidence: 58,
        summary: 'Risk profile is elevated and multidimensional. Chinese EV competition, NHTSA regulatory scrutiny of FSD, and key-person concentration in the CEO all contribute to an above-average risk score. Investors should size positions accordingly.',
        reasoning: [
          { point: 'BYD, SAIC, and NIO are aggressively pricing into Tesla\'s core sedan market segments in China and Europe', sentiment: 'negative' },
          { point: 'NHTSA has opened 40+ investigations into Tesla since 2021 — regulatory risk to FSD commercialization is material', sentiment: 'negative' },
          { point: 'Key-person risk: Tesla\'s brand, strategy, and investor sentiment are unusually tied to one individual', sentiment: 'negative' },
          { point: '$26B cash position and no immediate debt maturities means no liquidity crisis in the near term', sentiment: 'positive' },
          { point: 'Supercharger network as an industry standard (Ford, GM adopted) creates durable competitive advantage in infrastructure', sentiment: 'positive' },
        ],
        metrics: [
          { label: 'Competition Risk', value: 'High', trend: 'down' },
          { label: 'NHTSA Probes', value: '40+', trend: 'down' },
          { label: 'Debt Maturity', value: 'None near-term', trend: 'flat' },
          { label: 'Key-Person Risk', value: 'Critical', trend: 'down' },
        ],
        processingTime: '1.4s',
      },
    ],
    DEFAULT: [
      {
        agentId: 'financial',
        agentName: 'Financial Analyst',
        agentRole: 'Revenue · Profitability · Valuation',
        icon: '📊',
        gradientFrom: '#6366f1',
        gradientTo: '#8b5cf6',
        recommendation: 'INVEST',
        confidence: 78,
        summary: 'Strong financial fundamentals with consistent revenue growth, expanding margins, and disciplined capital allocation. Valuation is attractive relative to the peer group, offering a favorable risk/reward on a 12-month view.',
        reasoning: [
          { point: 'Revenue growth of 9.2% YoY is well above the sector median of 5.8%, indicating strong market share gains', sentiment: 'positive' },
          { point: 'Operating margin expanded 180bps YoY as fixed cost leverage increasingly flows to the bottom line', sentiment: 'positive' },
          { point: 'P/E of 24.3x is below the 5-year historical average of 27x, suggesting a discounted entry point', sentiment: 'positive' },
          { point: 'Debt/equity of 0.88x is manageable, though rising rates increase annual interest expense', sentiment: 'neutral' },
          { point: 'Free cash flow conversion at 94% of net income signals high-quality earnings', sentiment: 'positive' },
        ],
        metrics: [
          { label: 'Revenue Growth', value: '+9.2% YoY', trend: 'up' },
          { label: 'Operating Margin', value: '22.4%', trend: 'up' },
          { label: 'P/E Ratio', value: '24.3x', trend: 'up' },
          { label: 'FCF Conversion', value: '94%', trend: 'up' },
        ],
        processingTime: '1.2s',
      },
      {
        agentId: 'news',
        agentName: 'News Analyst',
        agentRole: 'Latest News · Market Sentiment · Product Launches',
        icon: '📰',
        gradientFrom: '#06b6d4',
        gradientTo: '#0ea5e9',
        recommendation: 'INVEST',
        confidence: 72,
        summary: 'News sentiment skews positive with recent earnings beats generating constructive analyst upgrades. Product launch reception has been favorable. Supply chain improvement stories are beginning to emerge, which should be a meaningful tailwind.',
        reasoning: [
          { point: 'Earnings beat consensus by 8% on revenue and 12% on EPS — the largest upside surprise in 6 quarters', sentiment: 'positive' },
          { point: 'Management raised full-year guidance for the second consecutive quarter — confidence in demand visibility', sentiment: 'positive' },
          { point: 'New product line receiving above-average customer satisfaction scores in early channel checks', sentiment: 'positive' },
          { point: 'Supply chain normalization reducing input cost pressure — expect 50–80bps gross margin tailwind in H2', sentiment: 'positive' },
          { point: 'One competitor announced a major product refresh — potential market share headwind in Q3', sentiment: 'negative' },
        ],
        metrics: [
          { label: 'Sentiment Score', value: '72/100', trend: 'up' },
          { label: 'Positive Articles', value: '74%', trend: 'up' },
          { label: 'Earnings Beat', value: '+8% Revenue', trend: 'up' },
          { label: 'Analyst Upgrades', value: '4 in 30d', trend: 'up' },
        ],
        processingTime: '0.9s',
      },
      {
        agentId: 'risk',
        agentName: 'Risk Analyst',
        agentRole: 'Competition · Legal Risks · Debt Risks',
        icon: '🛡️',
        gradientFrom: '#f59e0b',
        gradientTo: '#ef4444',
        recommendation: 'INVEST',
        confidence: 71,
        summary: 'Risk profile is moderate and well-understood. Competitive dynamics are intensifying but the company\'s moat is defensible. Legal exposure is limited. Debt structure is manageable with no near-term refinancing risk. Overall risk-adjusted return is favorable.',
        reasoning: [
          { point: 'Top 3 competitor announced a major price reduction — near-term market share pressure is likely', sentiment: 'negative' },
          { point: 'No material litigation exposure; largest pending case is an IP dispute with <$200M at risk', sentiment: 'positive' },
          { point: 'Debt maturity profile is well-laddered — no more than $2B due in any single year through 2027', sentiment: 'positive' },
          { point: 'Customer concentration: top 10 customers represent 28% of revenue — manageable but worth monitoring', sentiment: 'neutral' },
          { point: 'Strong network effects and switching costs protect core market segment from commoditization', sentiment: 'positive' },
        ],
        metrics: [
          { label: 'Competition Risk', value: 'Moderate', trend: 'flat' },
          { label: 'Legal Exposure', value: 'Low', trend: 'flat' },
          { label: 'Debt Maturity Risk', value: 'Low', trend: 'flat' },
          { label: 'Customer HHI', value: '0.28 (safe)', trend: 'flat' },
        ],
        processingTime: '1.3s',
      },
    ],
  };
  return data[ticker] ?? data.DEFAULT;
};

export const getCommitteeDecision = (ticker: string): CommitteeDecision => {
  const decisions: Record<string, CommitteeDecision> = {
    AAPL: {
      finalRecommendation: 'INVEST',
      confidence: 85,
      consensusSummary: "After reviewing all three analyst reports, the committee reaches a high-conviction INVEST decision. Apple's combination of a $99B free cash flow engine, the emerging Apple Intelligence upgrade cycle, and a dominant 2B+ device ecosystem creates a compelling multi-year compounding opportunity. The Services segment's 70%+ gross margins provide durable earnings quality. While China exposure and regulatory headwinds are real, they are well-understood and partially priced in. The 12-month price target of $225 represents 18.5% upside with a favorable asymmetric risk profile.",
      agentVotes: [
        { agentId: 'financial', vote: 'INVEST', weight: 40 },
        { agentId: 'news', vote: 'INVEST', weight: 35 },
        { agentId: 'risk', vote: 'INVEST', weight: 25 },
      ],
      keyFactors: [
        'Record Services revenue at 70%+ gross margins is the primary thesis driver',
        'Apple Intelligence creates strongest iPhone upgrade cycle since Face ID launch',
        '$110B buyback program directly supports EPS accretion through 2026',
        'Vision Pro enterprise adoption establishing presence in spatial computing market',
      ],
      dissent: 'Risk Analyst flagged China concentration risk (18% revenue) as an underappreciated tail risk. The committee acknowledges this exposure and recommends position sizing at no more than 8% of a diversified portfolio.',
      meetingDate: 'June 18, 2025',
    },
    TSLA: {
      finalRecommendation: 'WATCHLIST',
      confidence: 57,
      consensusSummary: "The committee reached a WATCHLIST consensus following a divided deliberation. Financial fundamentals are deteriorating with automotive margins in structural decline. News sentiment is volatile and the regulatory environment for FSD remains uncertain. While the Energy segment and FSD optionality are real, they are insufficient to overcome valuation concerns at 85x earnings. The committee recommends monitoring for three specific catalysts before upgrading to INVEST: (1) automotive gross margin recovery above 20%, (2) FSD commercial approval in at least one US state, or (3) meaningful price correction below $200.",
      agentVotes: [
        { agentId: 'financial', vote: 'WATCHLIST', weight: 40 },
        { agentId: 'news', vote: 'WATCHLIST', weight: 35 },
        { agentId: 'risk', vote: 'WATCHLIST', weight: 25 },
      ],
      keyFactors: [
        'Automotive gross margin decline from 26% to 17% is the primary concern',
        'P/E of 85x requires flawless execution with no margin for error',
        'FSD regulatory approval could be transformational — but timeline remains uncertain',
        'Energy storage growth (100%+ YoY) is a genuine bright spot being undervalued',
      ],
      dissent: 'News Analyst assigned a slightly higher confidence to WATCHLIST (61%) noting that FSD v12 reviews are meaningfully better than prior versions and could accelerate the regulatory timeline.',
      meetingDate: 'June 18, 2025',
    },
    DEFAULT: {
      finalRecommendation: 'INVEST',
      confidence: 74,
      consensusSummary: "The Investment Committee unanimously recommends INVEST based on a convergence of strong financial fundamentals, positive news momentum, and a manageable risk profile. Revenue growth of 9.2% significantly outpaces the sector median, while the P/E of 24.3x offers a historically attractive entry point. The committee's 12-month price target implies 17.8% upside with a favorable risk/reward ratio. Key catalysts include continued margin expansion, new product cycle, and potential guidance raises.",
      agentVotes: [
        { agentId: 'financial', vote: 'INVEST', weight: 40 },
        { agentId: 'news', vote: 'INVEST', weight: 35 },
        { agentId: 'risk', vote: 'INVEST', weight: 25 },
      ],
      keyFactors: [
        'Revenue growth materially outpacing sector peers across multiple quarters',
        'Margin expansion story intact with further operating leverage ahead',
        'Valuation below historical averages creates asymmetric upside potential',
        'Risk profile is moderate and well-understood by the market',
      ],
      meetingDate: 'June 18, 2025',
    },
  };
  return decisions[ticker] ?? decisions.DEFAULT;
};

// ── Legacy committee data (kept for compatibility) ─────────────────────
export const getCommitteeData = (ticker: string): CommitteeData => {
  const committees: Record<string, CommitteeData> = {
    AAPL: {
      meetingDate: 'June 18, 2025',
      consensus: 'INVEST',
      votingBreakdown: { invest: 4, watchlist: 1, pass: 0 },
      members: [
        { id: '1', name: 'Dr. Sarah Chen', role: 'Chief Investment Officer', avatar: 'SC', vote: 'INVEST', conviction: 'High', comment: "Apple's AI integration is a multi-year earnings catalyst that the market is underpricing.", yearsExperience: 18 },
        { id: '2', name: 'Marcus Williams', role: 'Senior Tech Analyst', avatar: 'MW', vote: 'INVEST', conviction: 'High', comment: 'Services margin expansion alone justifies current valuation.', yearsExperience: 12 },
        { id: '3', name: 'Priya Kapoor', role: 'Macro Strategist', avatar: 'PK', vote: 'WATCHLIST', conviction: 'Medium', comment: 'Strong business, but China risk is underappreciated at current levels.', yearsExperience: 9 },
        { id: '4', name: 'James Thornton', role: 'Quantitative Analyst', avatar: 'JT', vote: 'INVEST', conviction: 'Medium', comment: 'Factor model signals strong momentum and quality on a 12-month view.', yearsExperience: 7 },
        { id: '5', name: 'Elena Vasquez', role: 'ESG & Risk Analyst', avatar: 'EV', vote: 'INVEST', conviction: 'High', comment: 'Apple leads on ESG metrics reducing tail risk from regulatory events.', yearsExperience: 11 },
      ],
    },
    DEFAULT: {
      meetingDate: 'June 18, 2025',
      consensus: 'INVEST',
      votingBreakdown: { invest: 3, watchlist: 1, pass: 1 },
      members: [
        { id: '1', name: 'Dr. Sarah Chen', role: 'Chief Investment Officer', avatar: 'SC', vote: 'INVEST', conviction: 'High', comment: 'Compelling risk/reward with multiple near-term catalysts on the horizon.', yearsExperience: 18 },
        { id: '2', name: 'Marcus Williams', role: 'Senior Tech Analyst', avatar: 'MW', vote: 'INVEST', conviction: 'Medium', comment: 'Revenue growth inflection visible in the data. Management execution gives us confidence.', yearsExperience: 12 },
        { id: '3', name: 'Priya Kapoor', role: 'Macro Strategist', avatar: 'PK', vote: 'WATCHLIST', conviction: 'Low', comment: 'Macro headwinds could delay the thesis.', yearsExperience: 9 },
        { id: '4', name: 'James Thornton', role: 'Quantitative Analyst', avatar: 'JT', vote: 'INVEST', conviction: 'Medium', comment: 'Quant signals are constructive. Momentum and quality factors both point higher.', yearsExperience: 7 },
        { id: '5', name: 'Elena Vasquez', role: 'ESG & Risk Analyst', avatar: 'EV', vote: 'PASS', conviction: 'Medium', comment: 'ESG risk flags and potential regulatory exposure make me cautious.', yearsExperience: 11 },
      ],
    },
  };
  return committees[ticker] ?? committees.DEFAULT;
};

export const dashboardStats = [
  { label: 'Companies Covered', value: '2,400+', icon: '🏢' },
  { label: 'Reports Generated', value: '48,200+', icon: '📄' },
  { label: 'Active Analysts', value: '1,200+', icon: '👥' },
  { label: 'Avg. Accuracy Rate', value: '78.4%', icon: '🎯' },
];
