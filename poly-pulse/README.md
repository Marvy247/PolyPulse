# PolyPulse 🔥

**Real-Time Market Intelligence & Alert System for Polymarket**

PolyPulse is a comprehensive monitoring and intelligence platform that helps traders, market makers, and researchers discover opportunities, track market movements, and receive instant alerts across the Polymarket ecosystem.

## 🎯 Features

### Phase 1: Core Intelligence (MVP)
- ✅ **Real-Time Market Monitoring**: Track 100+ active Polymarket markets simultaneously
- ✅ **Polymarket API Integration**: Full integration with CLOB, Gamma, and WebSocket APIs
- ✅ **Market Analytics**: Calculate spreads, liquidity scores, momentum, and volatility
- 🚧 **Arbitrage Detection**: Identify price discrepancies and profit opportunities
- 🚧 **Volume Spike Alerts**: Detect unusual trading activity in real-time
- 🚧 **Price Movement Tracking**: Monitor significant price changes across markets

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
```

## 🎯 Roadmap

### Week 1: Foundation ✅
- [x] Project setup
- [x] API client implementation
- [x] WebSocket integration
- [x] Type definitions
- [x] State management
- [x] Basic UI

### Week 2: Intelligence Engine 🚧
- [ ] Market scanner algorithms
- [ ] Alert engine logic
- [ ] Analytics dashboard
- [ ] Real-time updates

### Week 3: Alerts & Notifications
- [ ] Alert management UI
- [ ] Telegram bot integration
- [ ] Discord/Email notifications
- [ ] Alert history

### Week 4: Polish & Advanced Features
- [ ] Historical data & patterns
- [ ] Public API
- [ ] Performance optimization
- [ ] Documentation & demo

## 🏆 For Polymarket Builder Grant

### Problem Solved
PolyPulse addresses critical gaps in the Polymarket ecosystem:
1. **Fragmented Liquidity Visibility**: Provides comprehensive view of all markets
2. **Opportunity Discovery**: Automated detection of arbitrage and anomalies
3. **Real-Time Intelligence**: Instant alerts for price movements and volume spikes
4. **Developer Infrastructure**: Public API for other builders to integrate

### Differentiators
- **Technical Excellence**: Real-time WebSocket processing at scale
- **Ecosystem Value**: Benefits traders AND other builders
- **Professional Execution**: Modern architecture and clean code
- **Scalability**: Handles all Polymarket markets simultaneously

### Success Metrics (3 Months)
- 500+ active users
- 1000+ configured alerts
- 99.9% uptime
- <500ms alert latency
- 10+ projects using public API

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

## 📧 Contact

For questions or support, please open an issue or contact [your-email].

---

Built for the [Polymarket Builder Grant](https://builders.polymarket.com/) 🚀
