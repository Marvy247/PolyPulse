# PolyPulse 🔥

**Real-Time Market Intelligence & Alert System for Polymarket**

PolyPulse is a comprehensive monitoring and intelligence platform that helps traders, market makers, and researchers discover opportunities, track market movements, and receive instant alerts across the Polymarket ecosystem.

## 🎯 Features

### Phase 1: Core Intelligence (MVP) ✅ COMPLETE
- ✅ **Real-Time Market Monitoring**: Track 100+ active Polymarket markets simultaneously
- ✅ **Polymarket API Integration**: Full integration with CLOB, Gamma, and WebSocket APIs
- ✅ **Market Analytics**: Calculate spreads, liquidity scores, momentum, and volatility
- ✅ **Arbitrage Detection**: Identify YES+NO price discrepancies and profit opportunities
- ✅ **Volume Spike Alerts**: Detect unusual trading activity in real-time (2.5x threshold)
- ✅ **Price Movement Tracking**: Monitor significant price changes across markets (5% threshold)
- ✅ **Live Updates Feed**: Real-time WebSocket stream of market activity
- ✅ **Comprehensive Testing**: 25 unit tests for analytics engine
- ✅ **Error Handling**: Graceful error boundaries and loading states

### Phase 2: Advanced Features (Coming Soon)
- 📊 Historical data storage and pattern recognition
- 🔔 Multi-channel notifications (Telegram, Discord, Email)
- 📈 Advanced charting and visualization
- 🎯 Custom alert rules and conditions
- 🔌 Public API for third-party integrations

## 🚀 Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: React Query (@tanstack/react-query)
- **API Client**: Axios
- **Real-Time**: WebSocket (native)
- **UI Components**: shadcn/ui, Lucide Icons
- **Charts**: Recharts

## 📦 Installation

```bash
# Clone the repository
git clone <repository-url>
cd poly-pulse

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local

# Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the app.

## 🔑 Environment Variables

```env
# Polymarket API Configuration
NEXT_PUBLIC_POLYMARKET_CLOB_API=https://clob.polymarket.com
NEXT_PUBLIC_POLYMARKET_GAMMA_API=https://gamma-api.polymarket.com
NEXT_PUBLIC_POLYMARKET_WS_URL=wss://ws-subscriptions-clob.polymarket.com/ws

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📁 Project Structure

```
poly-pulse/
├── app/                      # Next.js app directory
│   ├── layout.tsx           # Root layout with providers
│   ├── page.tsx             # Main dashboard page
│   └── api/                 # API routes
├── components/              # React components
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── polymarket/         # Polymarket API clients
│   │   ├── config.ts       # API configuration
│   │   ├── gamma-client.ts # Gamma Markets API client
│   │   ├── clob-client.ts  # CLOB API client
│   │   ├── websocket-client.ts # WebSocket client
│   │   └── analytics.ts    # Market analytics utilities
│   ├── stores/             # Zustand stores
│   │   └── market-store.ts # Market state management
│   ├── hooks/              # Custom React hooks
│   │   └── use-markets.ts  # Market data hooks
│   └── providers/          # React context providers
│       └── query-provider.tsx # React Query provider
├── types/
│   └── polymarket.ts       # TypeScript type definitions
└── ...
```

## 🔌 API Integration

### Gamma Markets API
Fetches market metadata, events, and basic information:
- `/markets` - List all markets
- `/markets/{id}` - Get specific market
- `/events` - Get market events

### CLOB API
Provides order book data, trades, and pricing:
- `/book` - Order book data
- `/trades` - Recent trades
- `/price` - Current prices
- `/spread` - Bid-ask spreads

### WebSocket API
Real-time data streaming:
- Market updates
- Order book changes
- Trade executions
- Price movements

## 🎨 Key Components

### Market Store (Zustand)
Centralized state management for:
- Markets data and analytics
- Opportunities and alerts
- UI state and filters

### Custom Hooks
- `useMarkets()` - Fetch and auto-refresh markets
- `useTrendingMarkets()` - Get top markets by volume
- `useMarket(id)` - Fetch single market
- `useOrderBook(tokenId)` - Get order book data
- `useWebSocket()` - Manage WebSocket connection
- `useArbitrageDetector()` - Detect arbitrage opportunities

### Analytics Engine
- Market analytics calculation (spread, liquidity, momentum)
- Arbitrage detection algorithm
- Volume spike detection
- Price movement tracking
- Market ranking and filtering

## 🧪 Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Run tests
npm run test        # Watch mode
npm run test:run    # Single run
npm run test:ui     # UI mode
```

## ✅ Testing

PolyPulse includes comprehensive test coverage for the analytics engine:

- **25 unit tests** covering:
  - Arbitrage detection (YES+NO price discrepancies)
  - Volume spike detection (threshold-based)
  - Price movement tracking (5% default threshold)
  - Market ranking algorithms
  - Market filtering logic
  - Edge cases and error handling

Run tests with: `npm run test:run`

## 🎯 Implementation Status

### ✅ Completed Features
- [x] Project setup with Next.js 16, React 19, TypeScript
- [x] Polymarket API integration (Gamma, CLOB, WebSocket)
- [x] Type-safe data models and state management (Zustand)
- [x] Real-time market monitoring (auto-refresh every 30s)
- [x] Arbitrage detection algorithm (YES+NO price analysis)
- [x] Volume spike detection (category-based average comparison)
- [x] Price movement tracking (historical comparison)
- [x] Dynamic opportunities counter
- [x] Live updates feed with WebSocket status indicator
- [x] Comprehensive analytics dashboard
- [x] Professional UI with shadcn/ui components
- [x] Error boundaries and loading skeletons
- [x] 25 unit tests with Vitest
- [x] Production-ready build configuration

### 🚧 Phase 2: Advanced Features (Next)
- [ ] Historical data storage (database integration)
- [ ] Pattern recognition and ML predictions
- [ ] Alert management UI with custom rules
- [ ] Multi-channel notifications (Telegram, Discord, Email)
- [ ] User authentication and saved preferences
- [ ] Advanced charting with Recharts
- [ ] Public API for third-party integrations
- [ ] Performance monitoring and optimization

## 🏆 For Polymarket Builder Grant

### What is PolyPulse?

PolyPulse is a **real-time market intelligence platform built FOR Polymarket traders**. It's not a competing prediction market - it's an analytics and monitoring tool that makes trading on Polymarket more efficient and profitable.

**Think of it as:**
- Dune Analytics for Ethereum
- DEXTools for Uniswap  
- TradingView for traditional markets
- **PolyPulse for Polymarket**

### Problem Solved
PolyPulse addresses critical gaps in the Polymarket ecosystem:

1. **Fragmented Market Intelligence**: No single dashboard to monitor all markets simultaneously
2. **Hidden Opportunities**: Manual arbitrage detection is time-consuming and error-prone
3. **Delayed Reactions**: Traders miss volume spikes and price movements without real-time monitoring
4. **Information Overload**: Difficult to filter 100+ markets for actionable insights

### How It Works

**Built 100% on Polymarket APIs:**
- Fetches all market data from Polymarket's Gamma API
- Monitors order books via Polymarket's CLOB API  
- Receives real-time updates through Polymarket's WebSocket feed
- Does NOT compete with Polymarket - enhances the trading experience

**Architecture**:
- Modern Next.js 16 (App Router) + React 19 with TypeScript
- Real-time data pipeline: Polymarket APIs → Zustand Store → React Query → UI
- WebSocket integration for live Polymarket market updates
- Comprehensive analytics engine analyzing 100+ Polymarket markets
- Production-grade error handling and loading states

**Key Algorithms**:
- **Arbitrage Detection**: Identifies YES+NO price != 1.00 (accounting for 2% spread tolerance)
- **Volume Spike Detection**: Compares market volume against category averages (2.5x threshold)
- **Price Movement Tracking**: Tracks 5-minute price changes with 5% significance threshold
- **Market Ranking**: Multi-criteria scoring (volume, liquidity, activity, opportunity)

**Quality Assurance**:
- 25 unit tests with 100% pass rate
- Type-safe codebase (zero `any` types in core logic)
- Error boundaries preventing cascade failures
- Optimized re-renders with proper memoization

### Ecosystem Value for Polymarket

**Why This Helps Polymarket:**
1. 📈 **Increases Trading Activity**: Traders find more opportunities → more volume
2. 🎯 **Improves Market Efficiency**: Arbitrage detection helps price discovery
3. 👥 **Attracts Power Users**: Professional traders need tools like this
4. 🔧 **Reference Implementation**: Shows how to build on Polymarket APIs
5. 🌟 **Professional Image**: High-quality tools attract serious capital

**Technical Differentiators:**
✨ **Technical Excellence**: Real-time WebSocket processing, advanced analytics engine
📊 **Actionable Intelligence**: Not just data display - actual opportunity detection
🎯 **Production Ready**: Comprehensive testing, error handling, professional UI
🚀 **Scalable Design**: Handles 100+ Polymarket markets simultaneously
🧪 **Well Tested**: 25 automated tests ensuring reliability

### Current Capabilities (MVP)
- ✅ Real-time monitoring of 100+ Polymarket markets
- ✅ Automated arbitrage detection (price inefficiencies)
- ✅ Volume spike alerts (unusual activity detection)
- ✅ Price movement tracking (significant changes)
- ✅ Live WebSocket updates feed
- ✅ Professional dashboard with shadcn/ui
- ✅ Comprehensive error handling
- ✅ Production-ready build

### Roadmap & Future Vision
**Phase 2** (Next 3 months):
- Historical data tracking and pattern analysis
- Custom alert rules and notifications (Telegram, Discord)
- User accounts and saved preferences
- Advanced charting and visualization

**Phase 3** (6+ months):
- Machine learning price predictions
- Public API for ecosystem builders
- Mobile app (React Native)
- Community features (shared strategies, leaderboards)

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

## 📧 Contact

For questions or support, please open an issue or contact [your-email].

---

Built for the [Polymarket Builder Grant](https://builders.polymarket.com/) 🚀
