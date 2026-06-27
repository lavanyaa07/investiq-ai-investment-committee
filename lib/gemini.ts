/**
 * lib/gemini.ts
 *
 * Investment analysis via OpenRouter (OpenAI-compatible API).
 * Drop-in replacement for the previous Gemini integration —
 * all exported types and function signatures are unchanged.
 *
 * Environment variables:
 *   OPENROUTER_API_KEY  — required, from https://openrouter.ai/keys
 *   OPENROUTER_MODEL    — optional, defaults to "google/gemini-2.0-flash-exp:free"
 *   GEMINI_TIMEOUT_MS   — optional request timeout, defaults to 30000
 */

// ────────────────────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────────────────────

export type InvestmentAction = 'INVEST' | 'WATCHLIST' | 'PASS';
export type Sentiment = 'positive' | 'negative' | 'neutral';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface GeminiAnalysisInput {
  company: string;              // name or ticker supplied by the caller
  researchContext?: string;     // optional Tavily full-context string to ground the analysis
}

/** The structured object Gemini is asked to return and we parse into. */
export interface GeminiAnalysisResult {
  company: {
    name: string;
    ticker: string;
    sector: string;
    description: string;
  };
  summary: string;
  pros: string[];
  cons: string[];
  financialAnalysis: {
    agentRecommendation: InvestmentAction;
    confidence: number;         // 0–100
    summary: string;
    keyMetrics: {
      label: string;
      value: string;
      trend: 'up' | 'down' | 'flat';
    }[];
    reasoning: { point: string; sentiment: Sentiment }[];
  };
  newsAnalysis: {
    agentRecommendation: InvestmentAction;
    confidence: number;
    summary: string;
    sentimentBreakdown: {
      positive: number;
      negative: number;
      neutral: number;
      overallScore: number;
    };
    reasoning: { point: string; sentiment: Sentiment }[];
  };
  riskAnalysis: {
    agentRecommendation: InvestmentAction;
    confidence: number;
    summary: string;
    riskFactors: {
      category: string;
      level: RiskLevel;
      description: string;
    }[];
    reasoning: { point: string; sentiment: Sentiment }[];
  };
  score: {
    overall: number;            // 0–100
    grade: string;              // e.g. "A", "B+", "C"
    label: string;              // e.g. "Strong Invest", "Watchlist"
    dimensions: {
      category: string;
      score: number;
      description: string;
    }[];
  };
  confidence: number;           // 0–100, overall committee confidence
  recommendation: {
    action: InvestmentAction;
    rationale: string[];
    risks: string[];
    timeHorizon: string;
  };
}

// ────────────────────────────────────────────────────────────────────────────
// Internal OpenRouter / OpenAI-compatible REST types
// ────────────────────────────────────────────────────────────────────────────

interface OpenRouterChoice {
  message: { role: string; content: string };
  finish_reason?: string;
}

interface OpenRouterResponse {
  choices?: OpenRouterChoice[];
  error?:   { message: string; code?: number | string; type?: string };
}

// ────────────────────────────────────────────────────────────────────────────
// Custom error class
// ────────────────────────────────────────────────────────────────────────────

export class GeminiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly isRetryable: boolean = false,
  ) {
    super(message);
    this.name = 'GeminiError';
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Prompt builder
// ────────────────────────────────────────────────────────────────────────────

function buildPrompt(company: string, researchContext?: string): string {
  const contextSection = researchContext
    ? `
You have been provided with the following REAL-TIME web research about "${company}".
Base your analysis primarily on this data. Where data is missing or sparse, use your training knowledge.

<research_context>
${researchContext.slice(0, 12000)}
</research_context>
`
    : `
No real-time research data was available. Use your training knowledge to analyze "${company}".
`;

  return `You are an elite AI investment committee operating as four specialized agents:
1. Financial Analyst Agent — analyzes revenue, profitability, valuation metrics
2. News Analyst Agent — analyzes latest news, market sentiment, product launches
3. Risk Analyst Agent — analyzes competition, legal risks, debt risks
4. Investment Committee Agent — synthesizes all agents to produce a final recommendation
${contextSection}
Analyze the company "${company}" and return a JSON object only — no markdown fences, no prose outside the JSON, no trailing commas.

The JSON must exactly match this schema (all fields required):

{
  "company": {
    "name": "<full legal name>",
    "ticker": "<stock ticker or N/A>",
    "sector": "<GICS sector>",
    "description": "<one sentence description>"
  },
  "summary": "<2-3 sentence executive summary of the investment thesis>",
  "pros": ["<bullish point 1>", "<bullish point 2>", "<bullish point 3>"],
  "cons": ["<bearish point 1>", "<bearish point 2>", "<bearish point 3>"],
  "financialAnalysis": {
    "agentRecommendation": "<INVEST|WATCHLIST|PASS>",
    "confidence": <integer 0-100>,
    "summary": "<2-3 sentence financial assessment grounded in the research data>",
    "keyMetrics": [
      { "label": "<metric name>", "value": "<formatted value>", "trend": "<up|down|flat>" }
    ],
    "reasoning": [
      { "point": "<specific factual point from research>", "sentiment": "<positive|negative|neutral>" }
    ]
  },
  "newsAnalysis": {
    "agentRecommendation": "<INVEST|WATCHLIST|PASS>",
    "confidence": <integer 0-100>,
    "summary": "<2-3 sentence news and sentiment assessment grounded in the research data>",
    "sentimentBreakdown": {
      "positive": <integer percentage 0-100>,
      "negative": <integer percentage 0-100>,
      "neutral": <integer percentage 0-100>,
      "overallScore": <integer 0-100>
    },
    "reasoning": [
      { "point": "<specific news point from research>", "sentiment": "<positive|negative|neutral>" }
    ]
  },
  "riskAnalysis": {
    "agentRecommendation": "<INVEST|WATCHLIST|PASS>",
    "confidence": <integer 0-100>,
    "summary": "<2-3 sentence risk assessment grounded in the research data>",
    "riskFactors": [
      { "category": "<risk category>", "level": "<Low|Medium|High|Critical>", "description": "<specific risk detail from research>" }
    ],
    "reasoning": [
      { "point": "<specific risk point from research>", "sentiment": "<positive|negative|neutral>" }
    ]
  },
  "score": {
    "overall": <integer 0-100>,
    "grade": "<letter grade: A+|A|A-|B+|B|B-|C+|C|C-|D|F>",
    "label": "<short label like Strong Invest|Invest|Watchlist|Pass>",
    "dimensions": [
      { "category": "Fundamentals", "score": <0-100>, "description": "<one sentence>" },
      { "category": "Growth",       "score": <0-100>, "description": "<one sentence>" },
      { "category": "Momentum",     "score": <0-100>, "description": "<one sentence>" },
      { "category": "Valuation",    "score": <0-100>, "description": "<one sentence>" },
      { "category": "Sentiment",    "score": <0-100>, "description": "<one sentence>" },
      { "category": "Risk",         "score": <0-100>, "description": "<one sentence>" }
    ]
  },
  "confidence": <integer 0-100>,
  "recommendation": {
    "action": "<INVEST|WATCHLIST|PASS>",
    "rationale": ["<reason 1>", "<reason 2>", "<reason 3>"],
    "risks": ["<risk 1>", "<risk 2>", "<risk 3>"],
    "timeHorizon": "12 months"
  }
}

Rules:
- recommendation.action must be exactly one of: INVEST, WATCHLIST, PASS
- agentRecommendation fields must also be exactly one of: INVEST, WATCHLIST, PASS
- All confidence and score values must be integers between 0 and 100
- sentimentBreakdown positive + negative + neutral should sum to 100
- Ground every factual claim in the provided research data where available
- Return ONLY the JSON object. No code fences, no explanation, no markdown.`;
}

// ────────────────────────────────────────────────────────────────────────────
// Response validator
// ────────────────────────────────────────────────────────────────────────────

const VALID_ACTIONS: InvestmentAction[] = ['INVEST', 'WATCHLIST', 'PASS'];
const VALID_SENTIMENTS: Sentiment[]      = ['positive', 'negative', 'neutral'];
const VALID_RISK_LEVELS: RiskLevel[]     = ['Low', 'Medium', 'High', 'Critical'];
const VALID_TRENDS                       = ['up', 'down', 'flat'] as const;

function isValidAction(v: unknown): v is InvestmentAction {
  return typeof v === 'string' && VALID_ACTIONS.includes(v as InvestmentAction);
}

function isInteger0to100(v: unknown): boolean {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
}

function assertArray(v: unknown, path: string): asserts v is unknown[] {
  if (!Array.isArray(v)) throw new GeminiError(`${path} must be an array`, 'INVALID_RESPONSE_SHAPE');
}

function assertObject(v: unknown, path: string): asserts v is Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) {
    throw new GeminiError(`${path} must be an object`, 'INVALID_RESPONSE_SHAPE');
  }
}

/** Deep-validates the parsed object; throws GeminiError on any schema violation. */
function validateGeminiResult(raw: unknown): GeminiAnalysisResult {
  assertObject(raw, 'root');

  // ── company ──────────────────────────────────────────────────────────────
  assertObject(raw.company, 'company');
  if (typeof raw.company.name !== 'string' || raw.company.name.trim() === '') {
    throw new GeminiError('company.name must be a non-empty string', 'INVALID_RESPONSE_SHAPE');
  }
  if (typeof raw.company.ticker !== 'string') {
    throw new GeminiError('company.ticker must be a string', 'INVALID_RESPONSE_SHAPE');
  }
  if (typeof raw.company.sector !== 'string') {
    throw new GeminiError('company.sector must be a string', 'INVALID_RESPONSE_SHAPE');
  }
  if (typeof raw.company.description !== 'string') {
    throw new GeminiError('company.description must be a string', 'INVALID_RESPONSE_SHAPE');
  }

  // ── summary / pros / cons ──────────────────────────────────────────────
  if (typeof raw.summary !== 'string' || raw.summary.trim() === '') {
    throw new GeminiError('summary must be a non-empty string', 'INVALID_RESPONSE_SHAPE');
  }
  assertArray(raw.pros, 'pros');
  assertArray(raw.cons, 'cons');

  // ── financialAnalysis ──────────────────────────────────────────────────
  assertObject(raw.financialAnalysis, 'financialAnalysis');
  const fa = raw.financialAnalysis;
  if (!isValidAction(fa.agentRecommendation)) {
    throw new GeminiError('financialAnalysis.agentRecommendation must be INVEST|WATCHLIST|PASS', 'INVALID_RESPONSE_SHAPE');
  }
  if (!isInteger0to100(fa.confidence)) {
    throw new GeminiError('financialAnalysis.confidence must be an integer 0-100', 'INVALID_RESPONSE_SHAPE');
  }
  if (typeof fa.summary !== 'string') {
    throw new GeminiError('financialAnalysis.summary must be a string', 'INVALID_RESPONSE_SHAPE');
  }
  assertArray(fa.keyMetrics, 'financialAnalysis.keyMetrics');
  assertArray(fa.reasoning,  'financialAnalysis.reasoning');

  // validate each reasoning item's sentiment
  for (const item of fa.reasoning as Record<string, unknown>[]) {
    if (!VALID_SENTIMENTS.includes(item.sentiment as Sentiment)) {
      throw new GeminiError('financialAnalysis.reasoning[].sentiment must be positive|negative|neutral', 'INVALID_RESPONSE_SHAPE');
    }
  }

  // validate keyMetrics trends
  for (const m of fa.keyMetrics as Record<string, unknown>[]) {
    if (!VALID_TRENDS.includes(m.trend as 'up' | 'down' | 'flat')) {
      throw new GeminiError('financialAnalysis.keyMetrics[].trend must be up|down|flat', 'INVALID_RESPONSE_SHAPE');
    }
  }

  // ── newsAnalysis ───────────────────────────────────────────────────────
  assertObject(raw.newsAnalysis, 'newsAnalysis');
  const na = raw.newsAnalysis;
  if (!isValidAction(na.agentRecommendation)) {
    throw new GeminiError('newsAnalysis.agentRecommendation must be INVEST|WATCHLIST|PASS', 'INVALID_RESPONSE_SHAPE');
  }
  if (!isInteger0to100(na.confidence)) {
    throw new GeminiError('newsAnalysis.confidence must be an integer 0-100', 'INVALID_RESPONSE_SHAPE');
  }
  assertObject(na.sentimentBreakdown, 'newsAnalysis.sentimentBreakdown');
  const sb = na.sentimentBreakdown as Record<string, unknown>;
  if (!isInteger0to100(sb.overallScore)) {
    throw new GeminiError('newsAnalysis.sentimentBreakdown.overallScore must be 0-100', 'INVALID_RESPONSE_SHAPE');
  }
  assertArray(na.reasoning, 'newsAnalysis.reasoning');

  // ── riskAnalysis ──────────────────────────────────────────────────────
  assertObject(raw.riskAnalysis, 'riskAnalysis');
  const ra = raw.riskAnalysis;
  if (!isValidAction(ra.agentRecommendation)) {
    throw new GeminiError('riskAnalysis.agentRecommendation must be INVEST|WATCHLIST|PASS', 'INVALID_RESPONSE_SHAPE');
  }
  if (!isInteger0to100(ra.confidence)) {
    throw new GeminiError('riskAnalysis.confidence must be an integer 0-100', 'INVALID_RESPONSE_SHAPE');
  }
  assertArray(ra.riskFactors, 'riskAnalysis.riskFactors');
  for (const f of ra.riskFactors as Record<string, unknown>[]) {
    if (!VALID_RISK_LEVELS.includes(f.level as RiskLevel)) {
      throw new GeminiError('riskAnalysis.riskFactors[].level must be Low|Medium|High|Critical', 'INVALID_RESPONSE_SHAPE');
    }
  }

  // ── score ──────────────────────────────────────────────────────────────
  assertObject(raw.score, 'score');
  const sc = raw.score;
  if (!isInteger0to100(sc.overall)) {
    throw new GeminiError('score.overall must be an integer 0-100', 'INVALID_RESPONSE_SHAPE');
  }
  if (typeof sc.grade !== 'string' || sc.grade.trim() === '') {
    throw new GeminiError('score.grade must be a non-empty string', 'INVALID_RESPONSE_SHAPE');
  }
  if (typeof sc.label !== 'string') {
    throw new GeminiError('score.label must be a string', 'INVALID_RESPONSE_SHAPE');
  }
  assertArray(sc.dimensions, 'score.dimensions');
  if ((sc.dimensions as unknown[]).length < 1) {
    throw new GeminiError('score.dimensions must have at least 1 entry', 'INVALID_RESPONSE_SHAPE');
  }

  // ── top-level confidence ───────────────────────────────────────────────
  if (!isInteger0to100(raw.confidence)) {
    throw new GeminiError('confidence must be an integer 0-100', 'INVALID_RESPONSE_SHAPE');
  }

  // ── recommendation ────────────────────────────────────────────────────
  assertObject(raw.recommendation, 'recommendation');
  const rec = raw.recommendation;
  if (!isValidAction(rec.action)) {
    throw new GeminiError('recommendation.action must be INVEST|WATCHLIST|PASS', 'INVALID_RESPONSE_SHAPE');
  }
  assertArray(rec.rationale, 'recommendation.rationale');
  assertArray(rec.risks,     'recommendation.risks');
  if (typeof rec.timeHorizon !== 'string') {
    throw new GeminiError('recommendation.timeHorizon must be a string', 'INVALID_RESPONSE_SHAPE');
  }

  // All checks passed — return as the typed result
  return raw as unknown as GeminiAnalysisResult;
}

// ────────────────────────────────────────────────────────────────────────────
// JSON extractor — strips markdown fences if Gemini wraps response
// ────────────────────────────────────────────────────────────────────────────

function extractJson(text: string): string {
  const trimmed = text.trim();

  // Strip ```json ... ``` or ``` ... ``` fences
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  const raw = fenced ? fenced[1].trim() : trimmed;

  // Find the outermost { ... } block (handles preamble prose)
  const firstBrace = raw.indexOf('{');
  const lastBrace  = raw.lastIndexOf('}');
  const jsonBlock  = (firstBrace !== -1 && lastBrace > firstBrace)
    ? raw.slice(firstBrace, lastBrace + 1)
    : raw;

  // Sanitize bare control characters (ASCII 0x00–0x1F except tab \t)
  // that some models embed inside string values, causing JSON.parse to fail.
  // We replace them with a space — safe because they appear only in prose strings.
  return jsonBlock.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ' ');
}

// ────────────────────────────────────────────────────────────────────────────
// Main exported function
// ────────────────────────────────────────────────────────────────────────────

/**
 * Calls the Gemini API and returns a structured investment analysis.
 *
 * @throws {GeminiError} for API-level failures, validation failures, or config errors
 * @throws {Error} for unexpected network issues
 */
export async function generateInvestmentAnalysis(
  input: GeminiAnalysisInput,
): Promise<GeminiAnalysisResult> {
  // ── 1. Config ─────────────────────────────────────────────────────────────
  // Accept OPENROUTER_API_KEY (primary) or GEMINI_API_KEY (legacy fallback)
  const apiKey =
    process.env.OPENROUTER_API_KEY ||
    process.env.GEMINI_API_KEY ||
    '';

  if (!apiKey.trim() || apiKey.startsWith('your_')) {
    throw new GeminiError(
      'No AI API key configured. Set OPENROUTER_API_KEY (or GEMINI_API_KEY) in your environment.',
      'MISSING_API_KEY',
      false,
    );
  }

  // If running on a legacy Gemini-only key, still route through OpenRouter
  // (caller must set OPENROUTER_API_KEY for OpenRouter; GEMINI_API_KEY alone
  //  will fail at the OpenRouter auth step and fall back to mock gracefully)


  const model     = (process.env.OPENROUTER_MODEL ?? 'google/gemini-2.0-flash-exp:free').trim();
  // Keep per-request timeout tight so total pipeline (Tavily + retries) fits in Vercel's 60s
  const timeoutMs = parseInt(process.env.GEMINI_TIMEOUT_MS ?? '20000', 10) || 20000;
  const endpoint  = 'https://openrouter.ai/api/v1/chat/completions';

  // ── 2. Build request (OpenAI-compatible chat completions format) ───────────
  const prompt = buildPrompt(input.company, input.researchContext);
  const requestBody = {
    model,
    messages: [
      {
        role:    'system',
        content: 'You are an elite AI investment committee. Respond ONLY with a single valid JSON object. No markdown, no code fences, no explanation text. Keep string values concise (under 200 chars each) to avoid truncation.',
      },
      {
        role:    'user',
        content: prompt,
      },
    ],
    temperature:  0.2,
    top_p:        0.8,
    max_tokens:   8192,   // increased — full JSON schema needs ~5-7k tokens
    response_format: { type: 'json_object' },
  };

  // ── 3. Call OpenRouter with retry + exponential backoff (handles 429) ────
  // MAX_ATTEMPTS=2, BASE_DELAY=1s → worst case: 20s + 1s + 20s = 41s
  // Combined with ~10s Tavily, total stays under the 60s Vercel limit.
  const MAX_ATTEMPTS  = 2;
  const BASE_DELAY_MS = 1000;  // 1s → 2s → 8s

  let lastError: GeminiError | null = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timer      = setTimeout(() => controller.abort(), timeoutMs);

    let httpResponse: Response;
    try {
      httpResponse = await fetch(endpoint, {
        method:  'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer':  'http://localhost:3000',
          'X-Title':       'InvestIQ',
        },
        body:   JSON.stringify(requestBody),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new GeminiError(
          `OpenRouter request timed out after ${timeoutMs}ms`,
          'REQUEST_TIMEOUT',
          true,
        );
      }
      throw new GeminiError(
        `Network error calling OpenRouter: ${err instanceof Error ? err.message : String(err)}`,
        'NETWORK_ERROR',
        true,
      );
    } finally {
      clearTimeout(timer);
    }

    // ── Parse HTTP response ──────────────────────────────────────────────────
    let apiData: OpenRouterResponse;
    try {
      apiData = (await httpResponse.json()) as OpenRouterResponse;
    } catch {
      throw new GeminiError(
        `OpenRouter returned non-JSON response (HTTP ${httpResponse.status})`,
        'INVALID_API_RESPONSE',
      );
    }

    // ── Check for API-level errors ───────────────────────────────────────────
    if (!httpResponse.ok) {
      const apiMsg  = apiData.error?.message ?? `HTTP ${httpResponse.status}`;
      const isRetry = httpResponse.status === 429 || httpResponse.status >= 500;

      lastError = new GeminiError(
        `OpenRouter API error: ${apiMsg}`,
        `API_ERROR_${httpResponse.status}`,
        isRetry,
      );

      if (isRetry && attempt < MAX_ATTEMPTS) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);  // 2s, 4s
        console.warn(
          `[openrouter] Attempt ${attempt}/${MAX_ATTEMPTS} hit ${httpResponse.status}. ` +
          `Retrying in ${delay}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      // Non-retryable or last attempt exhausted
      throw lastError;
    }

    // ── Success: extract content from OpenAI-compatible response ─────────────
    const choice = apiData.choices?.[0];
    if (!choice) {
      throw new GeminiError(
        'OpenRouter returned no choices in the response',
        'EMPTY_CANDIDATES',
      );
    }

    const rawText = choice.message?.content;
    if (typeof rawText !== 'string' || rawText.trim() === '') {
      throw new GeminiError(
        'OpenRouter choice contained no text content',
        'EMPTY_CONTENT',
      );
    }

    // ── Parse and validate JSON ──────────────────────────────────────────────
    const jsonString = extractJson(rawText);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch (err) {
      throw new GeminiError(
        `Failed to parse OpenRouter response as JSON: ${err instanceof Error ? err.message : String(err)}`,
        'JSON_PARSE_ERROR',
      );
    }

    return validateGeminiResult(parsed);
  }

  // Satisfies TypeScript — loop always returns or throws before here
  throw lastError ?? new GeminiError('OpenRouter: all retry attempts exhausted', 'RETRY_EXHAUSTED', false);
}
