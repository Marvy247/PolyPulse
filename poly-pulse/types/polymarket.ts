// Core Polymarket Types

export interface PolymarketMarket {
  id: string;
  question: string;
  description?: string;
  outcomes: string[];
  outcomePrices: string[];
  volume: string;
  volume24hr?: string;
  liquidity?: string;
  endDate: string;
  startDate?: string;
  image?: string;
  icon?: string;
  active: boolean;
  closed: boolean;
  marketSlug?: string;
  groupItemTitle?: string;
  groupItemThreshold?: string;
  questionID?: string;
  enableOrderBook: boolean;
  orderPriceMinTickSize?: number;
  orderMinSize?: number;
  clobTokenIds?: string[];
  tokens?: MarketToken[];
  category?: string;
  tags?: string[];
  spread?: number;
  liquidityScore?: number;
}

export interface MarketToken {
  tokenId: string;
  outcome: string;
  price: string;
  winner: boolean;
}

export interface OrderBookData {
  market: string;
  asset_id: string;
  bids: BookOrder[];
  asks: BookOrder[];
  timestamp: number;
}

export interface BookOrder {
  price: string;
  size: string;
}

export interface TradeData {
  id: string;
  market: string;
  asset_id: string;
  side: 'BUY' | 'SELL';
  size: string;
  price: string;
  timestamp: number;
  maker_address?: string;
  taker_address?: string;
}

export interface PriceUpdate {
  market: string;
  asset_id: string;
  price: string;
  timestamp: number;
}

export interface MarketEvent {
  id: string;
  title: string;
  slug: string;
  markets: PolymarketMarket[];
  createdAt: string;
  endDate: string;
  image?: string;
  category?: string;
}

// Analytics Types

export interface MarketAnalytics {
  marketId: string;
  priceChange24h: number;
  volumeChange24h: number;
  spread: number;
  liquidityScore: number;
  momentum: number;
  volatility: number;
  lastUpdated: number;
}

export interface ArbitrageOpportunity {
  marketId: string;
  market: PolymarketMarket;
  type: 'yes_no_arbitrage' | 'cross_market';
  expectedProfit: number;
  details: string;
  detectedAt: number;
}

export interface VolumeSpike {
  marketId: string;
  market: PolymarketMarket;
  currentVolume: number;
  averageVolume: number;
  spikePercentage: number;
  detectedAt: number;
}

export interface PriceMovement {
  marketId: string;
  market: PolymarketMarket;
  priceChange: number;
  timeframe: number;
  direction: 'up' | 'down';
  detectedAt: number;
}

// Alert Types

export type AlertType = 
  | 'price_above'
  | 'price_below'
  | 'volume_spike'
  | 'arbitrage'
  | 'new_market'
  | 'price_change'
  | 'spread_narrow';

export type AlertPriority = 'critical' | 'high' | 'medium' | 'low';

export type NotificationChannel = 'telegram' | 'discord' | 'email' | 'webhook' | 'in_app';

export interface Alert {
  id: string;
  userId: string;
  type: AlertType;
  priority: AlertPriority;
  marketId?: string;
  category?: string;
  conditions: AlertConditions;
  channels: NotificationChannel[];
  status: 'active' | 'paused' | 'triggered';
  createdAt: number;
  lastTriggered?: number;
}

export interface AlertConditions {
  priceThreshold?: number;
  volumeThreshold?: number;
  priceChangePercentage?: number;
  timeframe?: number;
  comparison?: 'above' | 'below' | 'equals';
}

export interface AlertTrigger {
  alertId: string;
  marketId: string;
  triggeredAt: number;
  conditionsMet: Record<string, any>;
  notifiedChannels: NotificationChannel[];
}

// WebSocket Message Types

export interface WSMessage {
  type: 'market_update' | 'trade' | 'orderbook' | 'price_change';
  data: any;
  timestamp: number;
}

export interface MarketSubscription {
  market: string;
  assets_ids: string[];
}

// API Response Types

export interface GammaMarketsResponse {
  data: PolymarketMarket[];
  count: number;
  next_cursor?: string;
}

export interface CLOBOrderBookResponse {
  success: boolean;
  data: OrderBookData;
}

export interface CLOBTradesResponse {
  success: boolean;
  data: TradeData[];
}

// Store Types

export interface MarketStore {
  markets: Map<string, PolymarketMarket>;
  analytics: Map<string, MarketAnalytics>;
  opportunities: ArbitrageOpportunity[];
  volumeSpikes: VolumeSpike[];
  priceMovements: PriceMovement[];
  loading: boolean;
  error: string | null;
  lastUpdated: number;
}
