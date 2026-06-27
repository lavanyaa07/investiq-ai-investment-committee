/**
 * lib/tavily.ts
 *
 * Tavily Search API integration for real-time company research.
 * Runs 5 parallel searches to collect structured research across:
 *   1. Company overview
 *   2. Latest news
 *   3. Financial highlights
 *   4. Industry trends
 *   5. Major risks
 *
 * Environment variables:
 *   TAVILY_API_KEY     — required, from https://tavily.com
 *   TAVILY_TIMEOUT_MS  — optional request timeout per search, default 15000
 *   TAVILY_MAX_RESULTS — optional results per query, default 5
 */

// ────────────────────────────────────────────────────────────────────────────
// Public types
// ────────────────────────────────────────────────────────────────────────────

/** One search result item returned by Tavily */
export interface TavilySource {
  title:     string;
  url:       string;
  content:   string;   // snippet / excerpt
  score:     number;   // relevance score 0–1
  publishedDate?: string;
}

/** One category of research collected for a company */
export interface ResearchCategory {
  category: 'overview' | 'news' | 'financials' | 'industry' | 'risks';
  query:    string;
  sources:  TavilySource[];
  /** Concatenated content from all sources, ready to paste into a prompt */
  context:  string;
}

/** Full Tavily research package for one company */
export interface TavilyResearchResult {
  company:    string;
  searchedAt: string;           // ISO-8601
  categories: ResearchCategory[];
  /** Flat list of all source URLs across all categories — for meta.sources */
  allSources: { title: string; url: string; category: string }[];
  /** Single combined context block ready to inject into a Gemini prompt */
  fullContext: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Custom error class
// ────────────────────────────────────────────────────────────────────────────

export class TavilyError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly isRetryable: boolean = false,
  ) {
    super(message);
    this.name = 'TavilyError';
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Internal Tavily REST types
// ────────────────────────────────────────────────────────────────────────────

interface TavilyApiResult {
  title:          string;
  url:            string;
  content:        string;
  score:          number;
  published_date?: string;
}

interface TavilyApiResponse {
  results?: TavilyApiResult[];
  error?:   string;
  answer?:  string;
}

// ────────────────────────────────────────────────────────────────────────────
// Query templates for each research category
// ────────────────────────────────────────────────────────────────────────────

function buildQueries(company: string): { category: ResearchCategory['category']; query: string }[] {
  return [
    {
      category: 'overview',
      query:    `${company} company overview business model products services market position 2024 2025`,
    },
    {
      category: 'news',
      query:    `${company} latest news announcements earnings results product launches partnerships 2024 2025`,
    },
    {
      category: 'financials',
      query:    `${company} financial results revenue earnings EPS profit margin free cash flow valuation 2024 2025`,
    },
    {
      category: 'industry',
      query:    `${company} industry trends market size competition competitive advantage sector outlook 2024 2025`,
    },
    {
      category: 'risks',
      query:    `${company} risks challenges regulatory legal debt competition headwinds concerns 2024 2025`,
    },
  ];
}

// ────────────────────────────────────────────────────────────────────────────
// Single Tavily search call
// ────────────────────────────────────────────────────────────────────────────

async function runSearch(
  query:      string,
  apiKey:     string,
  maxResults: number,
  timeoutMs:  number,
): Promise<TavilyApiResult[]> {
  const controller = new AbortController();
  const timer      = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch('https://api.tavily.com/search', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      signal:  controller.signal,
      body: JSON.stringify({
        api_key:        apiKey,
        query,
        search_depth:   'advanced',   // 'basic' | 'advanced'
        include_answer: false,
        max_results:    maxResults,
        include_domains: [],
        exclude_domains: [],
      }),
    });
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new TavilyError(
        `Tavily search timed out after ${timeoutMs}ms for query: "${query}"`,
        'SEARCH_TIMEOUT',
        true,
      );
    }
    throw new TavilyError(
      `Network error calling Tavily API: ${err instanceof Error ? err.message : String(err)}`,
      'NETWORK_ERROR',
      true,
    );
  } finally {
    clearTimeout(timer);
  }

  let data: TavilyApiResponse;
  try {
    data = (await response.json()) as TavilyApiResponse;
  } catch {
    throw new TavilyError(
      `Tavily API returned non-JSON response (HTTP ${response.status})`,
      'INVALID_RESPONSE',
    );
  }

  if (!response.ok) {
    const msg      = data.error ?? `HTTP ${response.status}`;
    const isRetry  = response.status === 429 || response.status >= 500;
    throw new TavilyError(
      `Tavily API error: ${msg}`,
      `API_ERROR_${response.status}`,
      isRetry,
    );
  }

  return data.results ?? [];
}

// ────────────────────────────────────────────────────────────────────────────
// Context formatter — converts results into a readable prompt block
// ────────────────────────────────────────────────────────────────────────────

function formatContext(category: string, results: TavilyApiResult[]): string {
  if (results.length === 0) return `[No ${category} data found]\n`;

  return results
    .map((r, i) =>
      `[${category.toUpperCase()} SOURCE ${i + 1}]\n` +
      `Title: ${r.title}\n` +
      `URL: ${r.url}\n` +
      (r.published_date ? `Date: ${r.published_date}\n` : '') +
      `Content: ${r.content.slice(0, 800)}\n`,
    )
    .join('\n');
}

// ────────────────────────────────────────────────────────────────────────────
// Main exported function
// ────────────────────────────────────────────────────────────────────────────

/**
 * Runs 5 parallel Tavily searches to collect real-time research for a company.
 * Returns structured results with source URLs and a combined context string
 * ready to inject into a Gemini prompt.
 *
 * On complete failure, throws TavilyError.
 * Individual category failures are silently degraded to empty results
 * so a partial result set is always usable.
 *
 * @throws {TavilyError} when API key is missing or all searches fail
 */
export async function searchCompanyResearch(
  company: string,
): Promise<TavilyResearchResult> {
  // ── 1. Config ──────────────────────────────────────────────────────────────
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'your_tavily_api_key_here') {
    throw new TavilyError(
      'TAVILY_API_KEY is not configured',
      'MISSING_API_KEY',
      false,
    );
  }

  const timeoutMs  = parseInt(process.env.TAVILY_TIMEOUT_MS  ?? '15000', 10) || 15000;
  const maxResults = parseInt(process.env.TAVILY_MAX_RESULTS ?? '5',     10) || 5;

  // ── 2. Run all searches in parallel ───────────────────────────────────────
  const queries = buildQueries(company);

  const settled = await Promise.allSettled(
    queries.map(({ query }) => runSearch(query, apiKey, maxResults, timeoutMs)),
  );

  // ── 3. Assemble categories — degrade gracefully on partial failures ────────
  let successCount = 0;
  const categories: ResearchCategory[] = queries.map(({ category, query }, i) => {
    const result = settled[i];

    if (result.status === 'fulfilled') {
      successCount++;
      const rawResults = result.value;
      const sources: TavilySource[] = rawResults.map((r) => ({
        title:         r.title,
        url:           r.url,
        content:       r.content,
        score:         r.score,
        publishedDate: r.published_date,
      }));
      return {
        category,
        query,
        sources,
        context: formatContext(category, rawResults),
      };
    } else {
      // Individual search failed — log and continue with empty placeholder
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.warn(`[tavily] "${category}" search failed for "${company}": ${reason}`);
      return {
        category,
        query,
        sources: [],
        context: `[${category.toUpperCase()} DATA UNAVAILABLE: ${reason}]\n`,
      };
    }
  });

  // ── 4. Guard: if ALL searches failed, throw instead of returning empty ─────
  if (successCount === 0) {
    throw new TavilyError(
      `All Tavily searches failed for "${company}". Check API key and network connectivity.`,
      'ALL_SEARCHES_FAILED',
      true,
    );
  }

  // ── 5. Build flat source list and full combined context ───────────────────
  const allSources = categories.flatMap(({ category, sources }) =>
    sources
      .filter((s) => s.score >= 0.3)           // only reasonably relevant sources
      .slice(0, 3)                              // max 3 per category in the list
      .map((s) => ({ title: s.title, url: s.url, category })),
  );

  const fullContext = [
    `=== REAL-TIME RESEARCH FOR: ${company.toUpperCase()} ===`,
    `Searched: ${new Date().toUTCString()}`,
    '',
    ...categories.map((c) => c.context),
  ].join('\n');

  return {
    company,
    searchedAt: new Date().toISOString(),
    categories,
    allSources,
    fullContext,
  };
}
