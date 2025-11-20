// Custom React Hooks for Market Data

'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { gammaClient } from '../polymarket/gamma-client';
import { clobClient } from '../polymarket/clob-client';
import { wsClient } from '../polymarket/websocket-client';
import { MarketAnalyzer } from '../polymarket/analytics';
import { useMarketStore } from '../stores/market-store';
import type { PolymarketMarket, OrderBookData } from '@/types/polymarket';

/**
 * Hook to fetch and manage all markets
 */
export function useMarkets(options?: {
  limit?: number;
  autoRefresh?: boolean;
  refreshInterval?: number;
}) {
  const { setMarkets, setLoading, setError } = useMarketStore();

  const query = useQuery({
    queryKey: ['markets', options?.limit],
    queryFn: async () => {
      const markets = await gammaClient.getMarkets({
        limit: options?.limit || 100,
        active: true,
      });
      return markets;
    },
    refetchInterval: options?.autoRefresh ? (options.refreshInterval || 30000) : false,
    staleTime: 10000,
  });

  useEffect(() => {
    if (query.data) {
      setMarkets(query.data);
    }
  }, [query.data, setMarkets]);

  useEffect(() => {
    setLoading(query.isLoading);
    setError(query.error ? String(query.error) : null);
  }, [query.isLoading, query.error, setLoading, setError]);

  return query;
}

/**
 * Hook to fetch trending markets
 */
export function useTrendingMarkets(limit: number = 20) {
  return useQuery({
    queryKey: ['markets', 'trending', limit],
    queryFn: () => gammaClient.getTrendingMarkets(limit),
    staleTime: 30000,
    refetchInterval: 60000,
  });
}

/**
 * Hook to fetch a single market by ID
 */
export function useMarket(marketId: string | null) {
  const { updateMarket } = useMarketStore();

  const query = useQuery({
    queryKey: ['market', marketId],
    queryFn: () => gammaClient.getMarketById(marketId!),
    enabled: !!marketId,
    staleTime: 10000,
  });

  useEffect(() => {
    if (query.data) {
      updateMarket(query.data);
    }
  }, [query.data, updateMarket]);

  return query;
}

/**
 * Hook to search markets
 */
export function useSearchMarkets(query: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['markets', 'search', query],
    queryFn: () => gammaClient.searchMarkets(query),
    enabled: enabled && query.length > 2,
    staleTime: 5000,
  });
}

/**
 * Hook to fetch markets by category
 */
export function useMarketsByCategory(category: string | null) {
  return useQuery({
    queryKey: ['markets', 'category', category],
    queryFn: () => gammaClient.getMarketsByCategory(category!),
    enabled: !!category,
    staleTime: 30000,
  });
}

/**
 * Hook to fetch order book data
 */
export function useOrderBook(tokenId: string | null) {
  return useQuery({
    queryKey: ['orderbook', tokenId],
    queryFn: () => clobClient.getOrderBook(tokenId!),
    enabled: !!tokenId,
    staleTime: 5000,
    refetchInterval: 10000,
  });
}

/**
 * Hook to fetch recent trades
 */
export function useTrades(tokenId: string | null, limit: number = 50) {
  return useQuery({
    queryKey: ['trades', tokenId, limit],
    queryFn: () => clobClient.getTrades(tokenId!, { limit }),
    enabled: !!tokenId,
    staleTime: 5000,
  });
}

/**
 * Hook for real-time WebSocket connection
 */
export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Skip WebSocket in SSR or if not in browser
    if (typeof window === 'undefined') return;

    const connect = async () => {
      try {
        await wsClient.connect();
        setConnected(true);
      } catch (error) {
        // WebSocket connection is optional, fail silently
        console.warn('WebSocket connection unavailable:', error instanceof Error ? error.message : 'Unknown error');
        setConnected(false);
      }
    };

    // Delay connection attempt to avoid blocking initial render
    const timer = setTimeout(connect, 1000);

    return () => {
      clearTimeout(timer);
      wsClient.disconnect();
      setConnected(false);
    };
  }, []);

  const subscribeToMarket = (marketId: string, assetIds?: string[]) => {
    if (connected) {
      wsClient.subscribeToMarket(marketId, assetIds);
    }
  };

  const subscribeToMarkets = (marketIds: string[]) => {
    if (connected) {
      wsClient.subscribeToMarkets(marketIds);
    }
  };

  return {
    connected,
    subscribeToMarket,
    subscribeToMarkets,
    client: wsClient,
  };
}

/**
 * Hook to detect arbitrage opportunities
 */
export function useArbitrageDetector(markets: PolymarketMarket[]) {
  const { addArbitrageOpportunity, addVolumeSpike, addPriceMovement } = useMarketStore();
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [previousMarkets, setPreviousMarkets] = useState<Map<string, PolymarketMarket>>(new Map());

  useEffect(() => {
    if (markets.length === 0) return;

    // Detect arbitrage opportunities
    const detected = markets
      .map(market => MarketAnalyzer.detectArbitrage(market))
      .filter((opp): opp is NonNullable<typeof opp> => opp !== null)
      .sort((a, b) => b.expectedProfit - a.expectedProfit);

    setOpportunities(detected);
    
    // Add to store (only new ones)
    detected.forEach(opp => addArbitrageOpportunity(opp));

    // Detect volume spikes
    markets.forEach(market => {
      const volumes = markets
        .filter(m => m.id !== market.id && m.category === market.category)
        .map(m => parseFloat(m.volume24hr || m.volume || '0'))
        .filter(v => v > 0);

      if (volumes.length > 0) {
        const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
        const spike = MarketAnalyzer.detectVolumeSpike(market, avgVolume, 2.5);
        
        if (spike) {
          addVolumeSpike(spike);
        }
      }
    });

    // Detect price movements (compare with previous state)
    // Using 1% threshold instead of 5% since Polymarket prices are relatively stable
    if (previousMarkets.size > 0) {
      markets.forEach(market => {
        const prevMarket = previousMarkets.get(market.id);
        
        if (prevMarket && prevMarket.outcomePrices?.[0]) {
          const prevPrice = parseFloat(prevMarket.outcomePrices[0]);
          // Lower threshold to 1% (0.01) to catch more movements in stable markets
          const movement = MarketAnalyzer.detectPriceMovement(market, prevPrice, 0.01);
          
          if (movement) {
            addPriceMovement(movement);
          }
        }
      });
    }

    // Update previous markets
    const marketMap = new Map<string, PolymarketMarket>();
    markets.forEach(m => marketMap.set(m.id, m));
    setPreviousMarkets(marketMap);
  }, [markets, addArbitrageOpportunity, addVolumeSpike, addPriceMovement]);

  return opportunities;
}

/**
 * Hook to track price movements
 */
export function usePriceTracker(marketId: string, threshold: number = 0.05) {
  const [previousPrice, setPreviousPrice] = useState<number | null>(null);
  const [movement, setMovement] = useState<any>(null);
  const { data: market } = useMarket(marketId);

  useEffect(() => {
    if (!market) return;

    const currentPrice = parseFloat(market.outcomePrices?.[0] || '0');

    if (previousPrice !== null) {
      const detected = MarketAnalyzer.detectPriceMovement(
        market,
        previousPrice,
        threshold
      );

      if (detected) {
        setMovement(detected);
      }
    }

    setPreviousPrice(currentPrice);
  }, [market, previousPrice, threshold]);

  return movement;
}

/**
 * Hook to calculate market analytics
 */
export function useMarketAnalytics(marketId: string) {
  const { data: market } = useMarket(marketId);
  const { setAnalytics } = useMarketStore();
  const [analytics, setLocalAnalytics] = useState<any>(null);

  useEffect(() => {
    if (!market) return;

    const calculated = MarketAnalyzer.calculateAnalytics(market);
    setLocalAnalytics(calculated);
    setAnalytics(marketId, calculated);
  }, [market, marketId, setAnalytics]);

  return analytics;
}

/**
 * Hook to get filtered and sorted markets from store
 */
export function useFilteredMarkets() {
  const getFilteredMarkets = useMarketStore(state => state.getFilteredMarkets);
  const searchQuery = useMarketStore(state => state.searchQuery);
  const categoryFilter = useMarketStore(state => state.categoryFilter);
  const sortBy = useMarketStore(state => state.sortBy);

  const [filteredMarkets, setFilteredMarkets] = useState<PolymarketMarket[]>([]);

  useEffect(() => {
    const markets = getFilteredMarkets();
    setFilteredMarkets(markets);
  }, [getFilteredMarkets, searchQuery, categoryFilter, sortBy]);

  return filteredMarkets;
}
