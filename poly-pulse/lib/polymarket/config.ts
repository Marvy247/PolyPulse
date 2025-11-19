// Polymarket API Configuration

export const POLYMARKET_CONFIG = {
  CLOB_API: process.env.NEXT_PUBLIC_POLYMARKET_CLOB_API || 'https://clob.polymarket.com',
  GAMMA_API: process.env.NEXT_PUBLIC_POLYMARKET_GAMMA_API || 'https://gamma-api.polymarket.com',
  WS_URL: process.env.NEXT_PUBLIC_POLYMARKET_WS_URL || 'wss://ws-subscriptions-clob.polymarket.com/ws',
} as const;

export const API_ENDPOINTS = {
  // Gamma Markets API
  MARKETS: '/markets',
  MARKET_BY_ID: (id: string) => `/markets/${id}`,
  EVENTS: '/events',
  EVENTS_BY_SLUG: (slug: string) => `/events/${slug}`,
  PRICES: '/prices',
  
  // CLOB API
  ORDERBOOK: '/book',
  TRADES: '/trades',
  TICK_SIZE: '/tick-size',
  PRICE: '/price',
  SPREAD: '/spread',
  SAMPLING_SIMPLIFIED_MARKETS: '/sampling-simplified-markets',
  SAMPLING_MARKETS: '/sampling-markets',
} as const;

export const WS_CHANNELS = {
  MARKET: 'market',
  USER: 'user',
  BOOK: 'book',
  TRADES: 'trades',
} as const;

export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

export const REQUEST_CONFIG = {
  timeout: 10000,
  retries: 3,
  retryDelay: 1000,
};
