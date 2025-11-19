// Polymarket Gamma Markets API Client

import axios, { AxiosInstance } from 'axios';
import { POLYMARKET_CONFIG, API_ENDPOINTS, DEFAULT_HEADERS } from './config';
import type { 
  PolymarketMarket, 
  GammaMarketsResponse,
  MarketEvent 
} from '@/types/polymarket';

export class GammaClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: POLYMARKET_CONFIG.GAMMA_API,
      headers: DEFAULT_HEADERS,
      timeout: 10000,
    });
  }

  /**
   * Fetch all markets with optional filters
   */
  async getMarkets(params?: {
    limit?: number;
    offset?: number;
    closed?: boolean;
    archived?: boolean;
    order?: 'volume' | 'liquidity' | 'endDate';
    ascending?: boolean;
    active?: boolean;
  }): Promise<PolymarketMarket[]> {
    try {
      const response = await this.client.get<PolymarketMarket[]>(API_ENDPOINTS.MARKETS, {
        params: {
          limit: params?.limit || 100,
          offset: params?.offset || 0,
          closed: params?.closed ?? false,
          archived: params?.archived ?? false,
          order: params?.order || 'volume',
          ascending: params?.ascending ?? false,
          active: params?.active ?? true,
          ...params,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching markets:', error);
      throw error;
    }
  }

  /**
   * Fetch a single market by ID
   */
  async getMarketById(id: string): Promise<PolymarketMarket | null> {
    try {
      const response = await this.client.get<PolymarketMarket>(
        API_ENDPOINTS.MARKET_BY_ID(id)
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching market ${id}:`, error);
      return null;
    }
  }

  /**
   * Fetch multiple markets by IDs in parallel
   */
  async getMarketsByIds(ids: string[]): Promise<PolymarketMarket[]> {
    try {
      const requests = ids.map(id => this.getMarketById(id));
      const results = await Promise.allSettled(requests);
      
      return results
        .filter((result): result is PromiseFulfilledResult<PolymarketMarket> => 
          result.status === 'fulfilled' && result.value !== null
        )
        .map(result => result.value);
    } catch (error) {
      console.error('Error fetching markets by IDs:', error);
      return [];
    }
  }

  /**
   * Fetch events
   */
  async getEvents(params?: {
    limit?: number;
    offset?: number;
    archived?: boolean;
  }): Promise<MarketEvent[]> {
    try {
      const response = await this.client.get<MarketEvent[]>(API_ENDPOINTS.EVENTS, {
        params: {
          limit: params?.limit || 50,
          offset: params?.offset || 0,
          archived: params?.archived ?? false,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching events:', error);
      return [];
    }
  }

  /**
   * Fetch event by slug
   */
  async getEventBySlug(slug: string): Promise<MarketEvent | null> {
    try {
      const response = await this.client.get<MarketEvent>(
        API_ENDPOINTS.EVENTS_BY_SLUG(slug)
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching event ${slug}:`, error);
      return null;
    }
  }

  /**
   * Search markets by question text
   */
  async searchMarkets(query: string, limit: number = 20): Promise<PolymarketMarket[]> {
    try {
      const allMarkets = await this.getMarkets({ limit: 200 });
      const searchTerm = query.toLowerCase();
      
      return allMarkets
        .filter(market => 
          market.question.toLowerCase().includes(searchTerm) ||
          market.description?.toLowerCase().includes(searchTerm)
        )
        .slice(0, limit);
    } catch (error) {
      console.error('Error searching markets:', error);
      return [];
    }
  }

  /**
   * Get markets by category
   */
  async getMarketsByCategory(category: string, limit: number = 50): Promise<PolymarketMarket[]> {
    try {
      const markets = await this.getMarkets({ limit: 200 });
      return markets
        .filter(market => 
          market.category?.toLowerCase() === category.toLowerCase() ||
          market.tags?.some(tag => tag.toLowerCase() === category.toLowerCase())
        )
        .slice(0, limit);
    } catch (error) {
      console.error(`Error fetching markets by category ${category}:`, error);
      return [];
    }
  }

  /**
   * Get trending markets (high volume)
   */
  async getTrendingMarkets(limit: number = 20): Promise<PolymarketMarket[]> {
    try {
      return await this.getMarkets({
        limit,
        order: 'volume',
        ascending: false,
        active: true,
      });
    } catch (error) {
      console.error('Error fetching trending markets:', error);
      return [];
    }
  }
}

// Export singleton instance
export const gammaClient = new GammaClient();
