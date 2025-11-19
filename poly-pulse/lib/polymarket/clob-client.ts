// Polymarket CLOB API Client

import axios, { AxiosInstance } from 'axios';
import { POLYMARKET_CONFIG, API_ENDPOINTS, DEFAULT_HEADERS } from './config';
import type { 
  OrderBookData, 
  TradeData,
  CLOBOrderBookResponse,
  CLOBTradesResponse 
} from '@/types/polymarket';

export class CLOBClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: POLYMARKET_CONFIG.CLOB_API,
      headers: DEFAULT_HEADERS,
      timeout: 10000,
    });
  }

  /**
   * Get order book for a specific token
   */
  async getOrderBook(tokenId: string): Promise<OrderBookData | null> {
    try {
      const response = await this.client.get<OrderBookData>(API_ENDPOINTS.ORDERBOOK, {
        params: {
          token_id: tokenId,
        },
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching order book for token ${tokenId}:`, error);
      return null;
    }
  }

  /**
   * Get order books for multiple tokens
   */
  async getOrderBooks(tokenIds: string[]): Promise<Map<string, OrderBookData>> {
    try {
      const requests = tokenIds.map(id => this.getOrderBook(id));
      const results = await Promise.allSettled(requests);
      
      const orderBooks = new Map<string, OrderBookData>();
      
      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value) {
          orderBooks.set(tokenIds[index], result.value);
        }
      });
      
      return orderBooks;
    } catch (error) {
      console.error('Error fetching order books:', error);
      return new Map();
    }
  }

  /**
   * Get recent trades for a token
   */
  async getTrades(tokenId: string, params?: {
    limit?: number;
    before?: number;
    after?: number;
  }): Promise<TradeData[]> {
    try {
      const response = await this.client.get<TradeData[]>(API_ENDPOINTS.TRADES, {
        params: {
          token_id: tokenId,
          limit: params?.limit || 100,
          before: params?.before,
          after: params?.after,
        },
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching trades for token ${tokenId}:`, error);
      return [];
    }
  }

  /**
   * Get current price for a token
   */
  async getPrice(tokenId: string, side: 'buy' | 'sell' = 'buy'): Promise<number | null> {
    try {
      const response = await this.client.get<{ price: string }>(API_ENDPOINTS.PRICE, {
        params: {
          token_id: tokenId,
          side,
        },
      });
      return parseFloat(response.data.price);
    } catch (error) {
      console.error(`Error fetching price for token ${tokenId}:`, error);
      return null;
    }
  }

  /**
   * Get prices for multiple tokens
   */
  async getPrices(tokenIds: string[], side: 'buy' | 'sell' = 'buy'): Promise<Map<string, number>> {
    try {
      const requests = tokenIds.map(id => this.getPrice(id, side));
      const results = await Promise.allSettled(requests);
      
      const prices = new Map<string, number>();
      
      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value !== null) {
          prices.set(tokenIds[index], result.value);
        }
      });
      
      return prices;
    } catch (error) {
      console.error('Error fetching prices:', error);
      return new Map();
    }
  }

  /**
   * Get spread for a token
   */
  async getSpread(tokenId: string): Promise<number | null> {
    try {
      const response = await this.client.get<{ spread: string }>(API_ENDPOINTS.SPREAD, {
        params: {
          token_id: tokenId,
        },
      });
      return parseFloat(response.data.spread);
    } catch (error) {
      console.error(`Error fetching spread for token ${tokenId}:`, error);
      return null;
    }
  }

  /**
   * Get tick size for a token
   */
  async getTickSize(tokenId: string): Promise<number | null> {
    try {
      const response = await this.client.get<{ tick_size: string }>(API_ENDPOINTS.TICK_SIZE, {
        params: {
          token_id: tokenId,
        },
      });
      return parseFloat(response.data.tick_size);
    } catch (error) {
      console.error(`Error fetching tick size for token ${tokenId}:`, error);
      return null;
    }
  }

  /**
   * Get simplified markets data (includes prices, spreads, etc.)
   */
  async getSimplifiedMarkets(limit: number = 100): Promise<any[]> {
    try {
      const response = await this.client.get(API_ENDPOINTS.SAMPLING_SIMPLIFIED_MARKETS, {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching simplified markets:', error);
      return [];
    }
  }

  /**
   * Calculate order book depth (total liquidity on each side)
   */
  calculateDepth(orderBook: OrderBookData): {
    bidDepth: number;
    askDepth: number;
    totalDepth: number;
  } {
    const bidDepth = orderBook.bids.reduce(
      (sum, order) => sum + parseFloat(order.size),
      0
    );
    const askDepth = orderBook.asks.reduce(
      (sum, order) => sum + parseFloat(order.size),
      0
    );
    
    return {
      bidDepth,
      askDepth,
      totalDepth: bidDepth + askDepth,
    };
  }

  /**
   * Calculate mid price from order book
   */
  calculateMidPrice(orderBook: OrderBookData): number | null {
    if (orderBook.bids.length === 0 || orderBook.asks.length === 0) {
      return null;
    }
    
    const bestBid = parseFloat(orderBook.bids[0].price);
    const bestAsk = parseFloat(orderBook.asks[0].price);
    
    return (bestBid + bestAsk) / 2;
  }

  /**
   * Calculate spread percentage from order book
   */
  calculateSpreadPercentage(orderBook: OrderBookData): number | null {
    const midPrice = this.calculateMidPrice(orderBook);
    if (!midPrice || orderBook.bids.length === 0 || orderBook.asks.length === 0) {
      return null;
    }
    
    const bestBid = parseFloat(orderBook.bids[0].price);
    const bestAsk = parseFloat(orderBook.asks[0].price);
    const spread = bestAsk - bestBid;
    
    return (spread / midPrice) * 100;
  }
}

// Export singleton instance
export const clobClient = new CLOBClient();
