# InvestIQ — AI Investment Committee Platform

> **Professional investment research powered by a multi-agent AI committee.**
> Real-time web research · Financial analysis · Risk assessment · Final recommendation.

![InvestIQ Dashboard](public/og-preview.png)

---

## Overview

InvestIQ is a full-stack Next.js application that transforms a company name into a comprehensive investment report in seconds. It orchestrates a pipeline of AI agents — each specialising in Financial Analysis, News Sentiment, Risk Assessment, and a final Investment Committee decision — grounded by real-time web research from Tavily Search.

---

## Architecture

```
User Input (company name)
        │
        ▼
┌───────────────────┐
│  POST /api/research│  (Next.js App Router API route)
└────────┬──────────┘
         │
         ├─── 1. Resolve mock baseline (always — safety net)
         │
         ├─── 2. Tavily Search ──── fail? ──► warn + skip (non-fatal)
         │         │ 5 parallel queries:
         │         │  • Company overview
         │         │  • Latest news
         │         │  • Financial highlights
         │         │  • Industry trends
         │         │  • Major risks
         │
         ├─── 3. OpenRouter / AI ── fail? ──► warn + use mock (non-fatal)
         │         │ Model: google/gemini-2.0-flash-exp:free (configurable)
         │         │ Prompt: grounded with Tavily research context
         │         │ Output: structured JSON validated against schema
         │
         └─── 4. Merge & respond
                   │  dataSource: "gemini" | "mock"
                   │  meta.sources[]: real web URLs from Tavily
                   ▼
            ResearchResponse (JSON)
                   │
                   ▼
        ┌──────────────────┐
        │  /report/[ticker] │  (Next.js dynamic page)
        │  4 Agent Cards    │
        │  Score + Rec      │
        │  Source URLs      │
        └──────────────────┘
```

---

## Features

| Feature | Description |
|---|---|
| 🤖 **4-Agent AI Committee** | Financial Analyst · News Analyst · Risk Analyst · Investment Committee |
| 🔍 **Real-time Research** | Tavily Search fetches 15 live sources per company (SEC filings, news, earnings) |
| 📊 **Investment Scores** | 0–100 composite score with letter grade and dimensional breakdown |
| 🎯 **Recommendations** | INVEST · WATCHLIST · PASS with confidence %, rationale, and time horizon |
| 🛡️ **Graceful Fallback** | If any API fails, mock data ensures the app always returns a valid response |
| ⚡ **Retry + Backoff** | 3-attempt exponential backoff (2s → 4s → 8s) for AI rate limits |
| 🌐 **Source Citations** | All research URLs displayed in the report for transparency |
| 🌙 **Dark Mode UI** | Premium dark theme with glassmorphism and micro-animations |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **Language** | TypeScript 5 (strict, zero errors) |
| **Styling** | Vanilla CSS + CSS Modules |
| **AI Provider** | [OpenRouter](https://openrouter.ai) (OpenAI-compatible API) |
| **Web Search** | [Tavily Search API](https://tavily.com) |
| **Runtime** | Node.js 20+ / Vercel Edge-compatible |
| **Deployment** | [Vercel](https://vercel.com) |

---

## Local Setup

### Prerequisites
- Node.js 20+
- npm 9+
- An [OpenRouter API key](https://openrouter.ai/keys) (free)
- A [Tavily API key](https://app.tavily.com) (free tier available)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/investiq.git
cd investiq

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local and fill in your API keys

# 4. Start development server
npm run dev

# 5. Open http://localhost:3000
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENROUTER_API_KEY` | **Yes** | OpenRouter API key — get at [openrouter.ai/keys](https://openrouter.ai/keys) |
| `TAVILY_API_KEY` | Recommended | Tavily Search key — get at [app.tavily.com](https://app.tavily.com) |
| `OPENROUTER_MODEL` | No | AI model ID (default: `google/gemini-2.0-flash-exp:free`) |
| `GEMINI_API_KEY` | No | Legacy Gemini key (accepted as fallback for `OPENROUTER_API_KEY`) |
| `GEMINI_TIMEOUT_MS` | No | AI request timeout in ms (default: `30000`) |
| `TAVILY_TIMEOUT_MS` | No | Tavily request timeout in ms (default: `15000`) |
| `TAVILY_MAX_RESULTS` | No | Results per Tavily query (default: `5`) |

> **Note:** The app works without any API keys — it will serve mock data for all companies.

### Free Model Options for `OPENROUTER_MODEL`

```
google/gemini-2.0-flash-exp:free    # Default — Google Gemini 2.0 Flash
meta-llama/llama-3.3-70b-instruct:free
openai/gpt-oss-20b:free
google/gemma-4-31b-it:free
qwen/qwen3-coder:free
```

---

## Deployment to Vercel

### One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/investiq)

### Manual deployment

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Deploy
vercel

# 3. Set environment variables in Vercel dashboard:
#    https://vercel.com/YOUR_USERNAME/investiq/settings/environment-variables
#    Add: OPENROUTER_API_KEY, TAVILY_API_KEY
```

### Required Vercel Environment Variables

Set these in **Vercel Dashboard → Project → Settings → Environment Variables**:

| Variable | Value |
|---|---|
| `OPENROUTER_API_KEY` | Your OpenRouter key (`sk-or-v1-...`) |
| `TAVILY_API_KEY` | Your Tavily key (`tvly-...`) |

Optional but recommended:
| Variable | Value |
|---|---|
| `OPENROUTER_MODEL` | `meta-llama/llama-3.3-70b-instruct:free` |

---

## Example Usage

### API Request

```bash
curl -X POST https://your-app.vercel.app/api/research \
  -H "Content-Type: application/json" \
  -d '{"company": "Tesla"}'
```

### API Response

```json
{
  "company": {
    "name": "Tesla, Inc.",
    "ticker": "TSLA",
    "sector": "Electric Vehicles",
    "description": "Pioneer in electric vehicles and clean energy..."
  },
  "recommendation": {
    "action": "WATCHLIST",
    "rationale": ["Strong brand", "Growing EV market"],
    "risks": ["Intense competition", "Valuation concerns"],
    "timeHorizon": "12-18 months"
  },
  "score": { "overall": 72, "grade": "B+", "label": "Watchlist" },
  "confidence": 74,
  "meta": {
    "dataSource": "gemini",
    "sources": [
      { "title": "Tesla 10-K 2024", "url": "https://ir.tesla.com/...", "category": "financials" }
    ]
  }
}
```

---

## Fallback Strategy

InvestIQ is designed to **never crash**. Every external dependency has a graceful fallback:

```
OPENROUTER_API_KEY missing  →  Skip AI, use mock analysis
TAVILY_API_KEY missing       →  Skip search, Gemini uses training data only
AI returns 429 rate limit   →  Retry 3× with 2s/4s/8s backoff, then use mock
AI returns malformed JSON   →  Sanitize + parse, fall back to mock if still invalid
Tavily times out            →  Log warning, continue pipeline without context
All APIs fail               →  Return mock data with HTTP 200 (app stays online)
```

Mock data covers: **TSLA · AAPL · NVDA · MSFT · GOOGL · AMZN · META**

---

## Future Improvements

- [ ] **More mock companies** — expand beyond the current 7 tickers
- [ ] **Portfolio tracking** — save and compare multiple company reports
- [ ] **Chart visualisations** — D3 or Recharts for financial metrics
- [ ] **PDF export** — download full investment reports
- [ ] **Watchlist feature** — persist companies across sessions
- [ ] **Historical comparison** — compare current vs. past recommendations
- [ ] **Sector analysis** — aggregate insights across industry verticals
- [ ] **News feed integration** — live news alongside the AI summary
- [ ] **User authentication** — Clerk or NextAuth for personalised dashboards
- [ ] **Paid AI tier** — upgrade to Claude Sonnet or GPT-4o for deeper analysis

---

## Project Structure

```
investiq/
├── app/
│   ├── api/research/route.ts   # POST /api/research — main pipeline orchestrator
│   ├── report/[ticker]/        # Dynamic investment report page
│   ├── page.tsx                # Home page with company search
│   ├── layout.tsx              # Root layout + metadata
│   └── globals.css             # Global dark theme styles
├── components/
│   ├── cards/                  # AgentCard, FinancialCard, NewsCard, RiskCard, ScoreCard
│   ├── layout/                 # Navbar
│   ├── search/                 # CompanySearch
│   └── ui/                     # LoadingAnimation, RecommendationBadge
├── lib/
│   ├── gemini.ts               # OpenRouter/AI provider (generateInvestmentAnalysis)
│   └── tavily.ts               # Tavily Search (searchCompanyResearch)
├── types/
│   └── api.ts                  # Shared TypeScript interfaces
├── .env.example                # Environment variable template (safe to commit)
├── .gitignore
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## License

MIT — see [LICENSE](LICENSE) for details.
