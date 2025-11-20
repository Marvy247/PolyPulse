# ArbitrageIQ

**Advanced Analytics and Arbitrage Detection for Polymarket**

ArbitrageIQ is a production-ready analytics platform that provides real-time market intelligence, automated arbitrage detection, and comprehensive monitoring for Polymarket prediction markets. Built with modern web technologies and designed for professional traders, market makers, and quantitative researchers.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16.0+-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0+-blue.svg)](https://reactjs.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/tests-25%20passing-brightgreen.svg)](#testing)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Analytics Engine](#analytics-engine)
- [Testing](#testing)
- [Deployment](#deployment)
- [Performance Optimization](#performance-optimization)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

ArbitrageIQ addresses critical challenges faced by Polymarket traders:

- **Manual Market Scanning**: Automating the detection of arbitrage opportunities across 100+ markets
- **Price Inefficiencies**: Identifying when YES + NO outcome prices deviate from expected $1.00 total
- **Market Intelligence**: Real-time monitoring of volume spikes and significant price movements
- **Information Asymmetry**: Providing professional-grade analytics to all traders

### Problem Statement

Polymarket hosts hundreds of prediction markets, making manual analysis time-consuming and prone to missed opportunities. ArbitrageIQ solves this by providing automated, real-time analysis with multiple detection algorithms running continuously.

### Solution

A comprehensive analytics dashboard that:
- Monitors 100+ active markets simultaneously
- Detects arbitrage opportunities in real-time
- Identifies volume spikes (2.5x above category average)
- Tracks significant price movements (5%+ threshold)
- Provides instant alerts and actionable insights
- Refreshes data every 30 seconds via API polling

---

## Key Features

### 1. Arbitrage Detection

Automatically identifies pricing inefficiencies where the sum of YES and NO outcome prices deviates from $1.00, accounting for spreads and fees.

**Algorithm:**
```typescript
const totalPrice = yesPrice + noPrice;
const deviation = Math.abs(totalPrice - 1.0);

if (deviation > 0.02) { // 2% threshold for fees/spread
  const expectedProfit = ((1.0 - totalPrice) / totalPrice) * 100;
  // Alert generated
}
```

**Key Capabilities:**
- Real-time scanning of all active markets
- Profit margin calculation
- Historical opportunity tracking
- Direct links to Polymarket for execution

### 2. Volume Spike Detection

Monitors trading volume across markets and alerts when activity exceeds normal levels, indicating potential market movements.

**Algorithm:**
```typescript
const currentVolume = parseFloat(market.volume24hr);
const categoryAverage = calculateCategoryAverage(market.category);
const spikeRatio = currentVolume / categoryAverage;

if (spikeRatio > 2.5) { // 2.5x threshold
  // Volume spike detected
}
```

**Features:**
- Category-based comparison for fair analysis
- Configurable threshold multipliers
- Temporal tracking of spike patterns

### 3. Price Movement Tracking

Detects significant price changes by comparing current prices with historical data points.

**Algorithm:**
```typescript
const priceChange = (currentPrice - previousPrice) / previousPrice;

if (Math.abs(priceChange) > 0.05) { // 5% threshold
  const direction = priceChange > 0 ? 'up' : 'down';
  // Price movement detected
}
```

**Capabilities:**
- Configurable sensitivity thresholds
- Direction tracking (bullish/bearish)
- Integration with historical price data

### 4. Real-Time Dashboard

Professional-grade interface with:
- Live market data updates (30-second refresh)
- Responsive design (mobile/tablet/desktop)
- Dark mode support
- Interactive data visualization
- Filter and search capabilities

---

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        UI[React UI Components]
        State[Zustand State Management]
        Query[React Query Cache]
    end

    subgraph "Application Layer"
        Dashboard[Dashboard Page]
        Landing[Landing Page]
        Analytics[Analytics Engine]
    end

    subgraph "API Layer"
        APIRoutes[Next.js API Routes]
        GammaClient[Gamma API Client]
        CLOBClient[CLOB API Client]
        WSClient[WebSocket Client]
    end

    subgraph "External Services"
        GammaAPI[Polymarket Gamma API]
        CLOBAPI[Polymarket CLOB API]
        WSAPI[Polymarket WebSocket API]
    end

    UI --> State
    UI --> Query
    State --> Analytics
    Dashboard --> APIRoutes
    APIRoutes --> GammaClient
    APIRoutes --> CLOBClient
    Analytics --> WSClient
    GammaClient --> GammaAPI
    CLOBClient --> CLOBAPI
    WSClient --> WSAPI
```

### Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant Dashboard
    participant ReactQuery
    participant APIRoute
    participant GammaAPI
    participant Analytics
    participant Store

    User->>Dashboard: Load Dashboard
    Dashboard->>ReactQuery: Request Markets
    ReactQuery->>APIRoute: GET /api/markets
    APIRoute->>GammaAPI: Fetch Markets
    GammaAPI-->>APIRoute: Market Data
    APIRoute->>APIRoute: Transform JSON Strings
    APIRoute-->>ReactQuery: Parsed Data
    ReactQuery-->>Dashboard: Market List
    Dashboard->>Analytics: Analyze Markets
    Analytics->>Analytics: Detect Arbitrage
    Analytics->>Analytics: Check Volume Spikes
    Analytics->>Analytics: Track Price Movements
    Analytics->>Store: Store Opportunities
    Store-->>Dashboard: Update UI
    Dashboard-->>User: Display Results
```

### Component Architecture

```mermaid
graph LR
    subgraph "Pages"
        LP[Landing Page]
        DP[Dashboard Page]
    end

    subgraph "Layout Components"
        Nav[Navigation]
        Theme[Theme Toggle]
        Footer[Footer]
    end

    subgraph "Feature Components"
        AO[Arbitrage Opportunities]
        MA[Market Alerts]
        MU[Market Updates Feed]
        ML[Markets List]
    end

    subgraph "UI Components"
        Card[Card]
        Badge[Badge]
        Button[Button]
        Tooltip[Tooltip]
    end

    subgraph "Hooks"
        UM[useMarkets]
        UA[useArbitrageDetector]
        UW[useWebSocket]
    end

    subgraph "State"
        MS[Market Store]
        TP[Theme Provider]
        QP[Query Provider]
    end

    LP --> Nav
    LP --> Theme
    DP --> AO
    DP --> MA
    DP --> ML
    AO --> Card
    MA --> Badge
    UM --> MS
    UA --> MS
    DP --> UM
    DP --> UA
```

### Analytics Pipeline

```mermaid
flowchart TD
    Start([Market Data Input]) --> Parse[Parse JSON Strings]
    Parse --> Validate{Data Valid?}
    Validate -->|No| Error[Log Error]
    Validate -->|Yes| Arbitrage[Arbitrage Detection]
    
    Arbitrage --> CheckPrices{YES + NO ≠ 1.00?}
    CheckPrices -->|Yes| CalcProfit[Calculate Profit]
    CheckPrices -->|No| Volume[Volume Analysis]
    CalcProfit --> StoreArb[Store Opportunity]
    
    StoreArb --> Volume
    Volume --> CompareVol{Volume > 2.5x Avg?}
    CompareVol -->|Yes| StoreSpike[Store Spike]
    CompareVol -->|No| Price[Price Analysis]
    
    StoreSpike --> Price
    Price --> CheckPrice{Change > 5%?}
    CheckPrice -->|Yes| StoreMove[Store Movement]
    CheckPrice -->|No| Notify[Update UI]
    
    StoreMove --> Notify
    Notify --> End([Complete])
    Error --> End
```

---

## Technology Stack

### Frontend Framework
- **Next.js 16.0.3** - React framework with App Router, server components, and API routes
- **React 19.2.0** - Latest React with concurrent features and automatic batching
- **TypeScript 5.x** - Type-safe development with strict mode enabled

### State Management
- **Zustand 5.0.8** - Lightweight state management for global application state
- **React Query (TanStack Query) 5.90.10** - Server state management, caching, and synchronization

### UI Components & Styling
- **Tailwind CSS 4.x** - Utility-first CSS framework with custom design system
- **Radix UI** - Unstyled, accessible component primitives
- **Lucide React** - Icon library with 1000+ consistent icons
- **Framer Motion** - Production-ready animation library
- **shadcn/ui** - Re-usable component collection built on Radix UI

### Data Fetching & APIs
- **Axios 1.13.2** - Promise-based HTTP client with interceptors
- **WebSocket (native)** - Real-time bidirectional communication
- **Next.js API Routes** - Serverless API endpoints for CORS handling

### Testing
- **Vitest 4.0.10** - Fast unit test framework with ESM support
- **Testing Library (React) 16.3.0** - User-centric component testing
- **jsdom 27.2.0** - DOM implementation for testing

### Development Tools
- **ESLint 9.x** - Code quality and consistency enforcement
- **TypeScript ESLint** - TypeScript-specific linting rules
- **Git Hooks** - Pre-commit validation (optional)

### Build & Deployment
- **Turbopack** - Next.js's fast Rust-based bundler
- **Vercel** (recommended) - Zero-configuration deployment platform

---

## Getting Started

### Prerequisites

- **Node.js**: 18.0.0 or higher
- **npm**: 9.0.0 or higher (or yarn/pnpm equivalent)
- **Git**: For version control

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/arbitrage-iq.git
   cd arbitrage-iq
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   Copy the example environment file:
   ```bash
   cp .env.local.example .env.local
   ```

   The default values are:
   ```env
   # Polymarket API Endpoints (Public - No Authentication Required)
   NEXT_PUBLIC_POLYMARKET_GAMMA_API=https://gamma-api.polymarket.com
   NEXT_PUBLIC_POLYMARKET_CLOB_API=https://clob.polymarket.com
   NEXT_PUBLIC_POLYMARKET_WS_URL=wss://ws-subscriptions-clob.polymarket.com/ws
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quick Start Commands

```bash
# Development
npm run dev              # Start development server with hot reload

# Production Build
npm run build           # Create optimized production build
npm run start           # Start production server

# Testing
npm run test            # Run tests in watch mode
npm run test:run        # Run tests once (CI mode)
npm run test:ui         # Open Vitest UI dashboard

# Code Quality
npm run lint            # Run ESLint for code quality checks
```

---

## Project Structure

```
arbitrage-iq/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes (Server-side)
│   │   └── markets/
│   │       ├── route.ts          # GET /api/markets
│   │       └── [id]/
│   │           └── route.ts      # GET /api/markets/:id
│   ├── dashboard/                # Dashboard page
│   │   └── page.tsx
│   ├── page.tsx                  # Landing page (root)
│   ├── layout.tsx                # Root layout with providers
│   └── globals.css               # Global styles and theme
│
├── components/                   # React Components
│   ├── ui/                       # Base UI components (shadcn)
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── tooltip.tsx
│   ├── arbitrage-opportunities.tsx
│   ├── market-alerts.tsx
│   ├── market-updates-feed.tsx
│   ├── theme-toggle.tsx
│   └── websocket-status.tsx
│
├── lib/                          # Core Libraries
│   ├── hooks/                    # Custom React Hooks
│   │   └── use-markets.ts        # Market data hooks
│   ├── polymarket/               # Polymarket API Clients
│   │   ├── gamma-client.ts       # Gamma API client
│   │   ├── clob-client.ts        # CLOB API client
│   │   ├── websocket-client.ts   # WebSocket client
│   │   ├── analytics.ts          # Analytics engine
│   │   └── __tests__/            # Unit tests
│   │       └── analytics.test.ts
│   ├── providers/                # React Context Providers
│   │   ├── query-provider.tsx    # React Query setup
│   │   └── theme-provider.tsx    # Dark mode provider
│   ├── stores/                   # Zustand State Stores
│   │   └── market-store.ts       # Global market state
│   └── utils.ts                  # Utility functions
│
├── types/                        # TypeScript Type Definitions
│   └── polymarket.ts             # Polymarket data types
│
├── public/                       # Static Assets
│   └── (static files)
│
├── node_modules/                 # Dependencies (gitignored)
├── .next/                        # Next.js build output (gitignored)
│
├── package.json                  # Project dependencies
├── tsconfig.json                 # TypeScript configuration
├── next.config.ts                # Next.js configuration
├── vitest.config.ts              # Vitest test configuration
├── postcss.config.mjs            # PostCSS configuration
├── .env.local                    # Local environment variables (gitignored)
├── .env.local.example            # Environment variable template
├── .gitignore                    # Git ignore rules
└── README.md                     # This file
```

### Key Directories Explained

**`app/`**: Next.js 13+ App Router with file-based routing. Each folder can contain `page.tsx`, `layout.tsx`, and `loading.tsx`.

**`components/`**: Reusable React components. Split into `ui/` for base components and feature-specific components at root level.

**`lib/`**: Core business logic, API clients, hooks, and utilities. Organized by functionality.

**`types/`**: Centralized TypeScript type definitions for type safety across the application.

---

## API Integration

### Polymarket API Endpoints

ArbitrageIQ integrates with three official Polymarket APIs:

#### 1. Gamma API (Market Data)

**Base URL**: `https://gamma-api.polymarket.com`

**Endpoints Used**:
- `GET /markets` - List all markets with filters
- `GET /markets/:id` - Get specific market details
- `GET /events` - List events containing multiple markets

**Rate Limits**: No authentication required, reasonable rate limits apply

**Example Response**:
```json
{
  "id": "12345",
  "question": "Will Bitcoin reach $100k by end of 2024?",
  "outcomes": ["Yes", "No"],
  "outcomePrices": ["0.45", "0.55"],
  "volume": "1500000",
  "volume24hr": "250000",
  "active": true,
  "endDate": "2024-12-31T23:59:59Z"
}
```

#### 2. CLOB API (Order Book)

**Base URL**: `https://clob.polymarket.com`

**Endpoints Used**:
- `GET /orderbook/:tokenId` - Get order book depth
- `GET /trades/:tokenId` - Recent trade history

**Use Case**: Real-time price discovery and liquidity analysis

#### 3. WebSocket API (Real-Time Updates)

**URL**: `wss://ws-subscriptions-clob.polymarket.com/ws`

**Event Types**:
- `market_update` - Price changes
- `trade` - Trade executions
- `orderbook` - Order book updates

**Implementation**: Optional for enhanced real-time capabilities

### Data Transformation

Polymarket returns certain fields as JSON-encoded strings. ArbitrageIQ automatically parses these:

```typescript
// Before transformation
{
  "outcomes": "[\"Yes\",\"No\"]",
  "outcomePrices": "[\"0.45\",\"0.55\"]"
}

// After transformation (in API route)
{
  "outcomes": ["Yes", "No"],
  "outcomePrices": ["0.45", "0.55"]
}
```

### Error Handling

```typescript
try {
  const response = await axios.get(endpoint, { timeout: 15000 });
  return response.data;
} catch (error) {
  console.error('API Error:', error);
  // Return empty array to allow UI to render
  return [];
}
```

---

## Analytics Engine

### Core Algorithms

#### Arbitrage Detection

```typescript
class MarketAnalyzer {
  static detectArbitrage(market: PolymarketMarket): ArbitrageOpportunity | null {
    if (!market.outcomePrices || market.outcomePrices.length < 2) {
      return null;
    }

    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);
    const totalPrice = yesPrice + noPrice;

    // Arbitrage exists if YES + NO prices don't equal 1.00
    // Allow for small spread/fees (2% threshold)
    const deviation = Math.abs(totalPrice - 1.0);
    
    if (deviation > 0.02) {
      const expectedProfit = ((1.0 - totalPrice) / totalPrice) * 100;
      
      return {
        marketId: market.id,
        market,
        type: 'yes_no_arbitrage',
        expectedProfit,
        details: `YES: $${yesPrice.toFixed(3)}, NO: $${noPrice.toFixed(3)}, Total: $${totalPrice.toFixed(3)}`,
        detectedAt: Date.now(),
      };
    }

    return null;
  }
}
```

**Rationale**: In efficient markets, YES + NO should equal $1.00. Deviations represent arbitrage opportunities.

#### Volume Spike Detection

```typescript
static detectVolumeSpike(
  market: PolymarketMarket,
  averageVolume: number,
  threshold: number = 2.5
): VolumeSpike | null {
  const currentVolume = parseFloat(market.volume24hr || market.volume || '0');
  
  if (averageVolume === 0) return null;
  
  const ratio = currentVolume / averageVolume;
  
  if (ratio > threshold) {
    return {
      marketId: market.id,
      market,
      currentVolume,
      averageVolume,
      spikePercentage: (ratio - 1) * 100,
      detectedAt: Date.now(),
    };
  }

  return null;
}
```

**Rationale**: Volume spikes indicate increased market interest, often preceding price movements.

#### Price Movement Detection

```typescript
static detectPriceMovement(
  market: PolymarketMarket,
  previousPrice: number,
  threshold: number = 0.05
): PriceMovement | null {
  const currentPrice = parseFloat(market.outcomePrices?.[0] || '0');
  
  if (previousPrice === 0) return null;
  
  const priceChange = (currentPrice - previousPrice) / previousPrice;
  
  if (Math.abs(priceChange) > threshold) {
    return {
      marketId: market.id,
      market,
      priceChange: priceChange * 100,
      timeframe: 30, // 30 seconds (refresh interval)
      direction: priceChange > 0 ? 'up' : 'down',
      detectedAt: Date.now(),
    };
  }

  return null;
}
```

**Rationale**: Rapid price movements indicate market sentiment shifts and trading opportunities.

### Performance Considerations

- **Parallel Processing**: Markets analyzed concurrently using Promise.all
- **Memoization**: Results cached in Zustand store to prevent redundant calculations
- **Threshold Tuning**: Configurable thresholds prevent false positives
- **Incremental Updates**: Only new opportunities trigger UI updates

---

## Testing

### Test Suite Overview

ArbitrageIQ includes 25 comprehensive unit tests covering all critical analytics functions.

**Test Framework**: Vitest with React Testing Library

**Coverage**: 100% of analytics engine functions

### Running Tests

```bash
# Watch mode (development)
npm run test

# Single run (CI/CD)
npm run test:run

# UI Dashboard
npm run test:ui
```

### Test Categories

#### 1. Arbitrage Detection (5 tests)

```typescript
describe('detectArbitrage', () => {
  it('should detect arbitrage when YES + NO prices do not equal 1.00', () => {
    const market = createMockMarket({
      outcomePrices: ['0.45', '0.50'], // Total = 0.95
    });

    const result = MarketAnalyzer.detectArbitrage(market);

    expect(result).not.toBeNull();
    expect(result?.expectedProfit).toBeGreaterThan(0);
  });

  it('should not detect arbitrage when prices are balanced', () => {
    const market = createMockMarket({
      outcomePrices: ['0.48', '0.52'], // Total = 1.00
    });

    const result = MarketAnalyzer.detectArbitrage(market);

    expect(result).toBeNull();
  });
});
```

#### 2. Volume Spike Detection (5 tests)

Tests for:
- Spike detection above threshold
- No spike when volume is normal
- Category-based average calculation
- Zero volume handling
- Custom threshold support

#### 3. Price Movement Detection (5 tests)

Tests for:
- Upward price movements
- Downward price movements
- Movements below threshold (no alert)
- Zero previous price handling
- Custom threshold configuration

#### 4. Market Analytics (10 tests)

Tests for:
- Spread calculation
- Liquidity scoring
- Momentum calculation
- Market ranking algorithms
- Filter operations

### Test Output Example

```
 RUN  v4.0.10 /home/user/arbitrage-iq

 ✓ lib/polymarket/__tests__/analytics.test.ts (25 tests) 16ms
   ✓ Arbitrage Detection (5)
   ✓ Volume Spike Detection (5)
   ✓ Price Movement Detection (5)
   ✓ Market Analytics (5)
   ✓ Market Ranking (5)

 Test Files  1 passed (1)
      Tests  25 passed (25)
   Start at  10:30:00
   Duration  1.22s (transform 123ms, setup 124ms, collect 102ms, tests 16ms, environment 791ms, prepare 14ms)
```

---

## Deployment

### Vercel Deployment (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy to Production**
   ```bash
   vercel --prod
   ```

3. **Environment Variables**
   
   Set in Vercel Dashboard or via CLI:
   ```bash
   vercel env add NEXT_PUBLIC_POLYMARKET_GAMMA_API
   vercel env add NEXT_PUBLIC_POLYMARKET_CLOB_API
   vercel env add NEXT_PUBLIC_POLYMARKET_WS_URL
   ```

4. **Custom Domain** (Optional)
   ```bash
   vercel domains add yourdomain.com
   ```

### Docker Deployment

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine AS base
   
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   
   COPY . .
   RUN npm run build
   
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and Run**
   ```bash
   docker build -t arbitrage-iq .
   docker run -p 3000:3000 arbitrage-iq
   ```

### Manual Deployment

1. **Build for Production**
   ```bash
   npm run build
   ```

2. **Start Production Server**
   ```bash
   npm start
   ```

3. **Server Requirements**
   - Node.js 18+
   - 512MB RAM minimum
   - 1GB disk space
   - HTTPS recommended

### Environment-Specific Configurations

**Development**:
```env
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Production**:
```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://yourdomain.com
```

---

## Performance Optimization

### Current Optimizations

1. **React Query Caching**
   - 30-second stale time for market data
   - Background refetching every 30 seconds
   - Automatic cache invalidation

2. **Code Splitting**
   - Dynamic imports for heavy components
   - Route-based splitting via Next.js
   - Lazy loading of non-critical features

3. **Image Optimization**
   - Next.js Image component for automatic optimization
   - WebP format with fallbacks
   - Responsive image loading

4. **Bundle Optimization**
   - Tree shaking for unused code elimination
   - Minification and compression
   - Turbopack for faster builds

### Performance Metrics

**Lighthouse Scores** (Target):
- Performance: 95+
- Accessibility: 100
- Best Practices: 95+
- SEO: 100

**Core Web Vitals**:
- LCP (Largest Contentful Paint): < 2.5s
- FID (First Input Delay): < 100ms
- CLS (Cumulative Layout Shift): < 0.1

### Monitoring

**Recommended Tools**:
- Vercel Analytics for production metrics
- Sentry for error tracking
- LogRocket for user session replay

---

## Contributing

### Development Workflow

1. **Fork the Repository**
   ```bash
   git fork https://github.com/yourusername/arbitrage-iq.git
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Write code following project conventions
   - Add tests for new features
   - Update documentation

4. **Run Tests**
   ```bash
   npm run test:run
   npm run lint
   ```

5. **Commit Changes**
   ```bash
   git commit -m "feat: add new feature"
   ```

   **Commit Convention**:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation update
   - `test:` Test additions/updates
   - `refactor:` Code refactoring
   - `style:` Formatting changes
   - `chore:` Maintenance tasks

6. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Code Style Guidelines

**TypeScript**:
- Use explicit types, avoid `any`
- Prefer interfaces over types for object shapes
- Use enums for fixed sets of values

**React**:
- Functional components with hooks
- Custom hooks for reusable logic
- PropTypes or TypeScript interfaces for props

**CSS**:
- Tailwind utility classes preferred
- Component-scoped styles when necessary
- Dark mode variants for all components

### Pull Request Requirements

- All tests passing
- No ESLint errors
- Updated documentation
- Clear description of changes
- Screenshots for UI changes

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- **Polymarket** for providing public APIs
- **shadcn/ui** for component architecture inspiration
- **Next.js Team** for the excellent framework
- **Vercel** for hosting infrastructure

---

## Support

For questions, issues, or feature requests:

- **Issues**: [GitHub Issues](https://github.com/yourusername/arbitrage-iq/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/arbitrage-iq/discussions)
- **Email**: support@arbitrageiq.com

---

## Roadmap

### Phase 2 (Q1 2025)
- [ ] User authentication and accounts
- [ ] Custom alert notifications (Telegram, Discord, Email)
- [ ] Historical data tracking and charts
- [ ] Advanced filtering and search
- [ ] Portfolio tracking

### Phase 3 (Q2 2025)
- [ ] Public API for third-party integrations
- [ ] Mobile application (React Native)
- [ ] Machine learning price predictions
- [ ] Community features and strategy sharing
- [ ] Premium subscription tier

---

**Built with precision for the Polymarket ecosystem**

*Last Updated: November 2024*
