// Zustand Store for Market Data Management

import { create } from 'zustand';
import type {
  PolymarketMarket,
  MarketAnalytics,
  ArbitrageOpportunity,
  VolumeSpike,
  PriceMovement,
} from '@/types/polymarket';

interface MarketState {
  // Markets data
  markets: Map<string, PolymarketMarket>;
  analytics: Map<string, MarketAnalytics>;
  
  // Opportunities & alerts
  arbitrageOpportunities: ArbitrageOpportunity[];
  volumeSpikes: VolumeSpike[];
  priceMovements: PriceMovement[];
  
  // UI state
  loading: boolean;
  error: string | null;
  lastUpdated: number;
  selectedMarketId: string | null;
  
  // Filters & search
  searchQuery: string;
  categoryFilter: string | null;
  sortBy: 'volume' | 'liquidity' | 'activity' | 'recent';
  
  // Actions
  setMarkets: (markets: PolymarketMarket[]) => void;
  updateMarket: (market: PolymarketMarket) => void;
  setAnalytics: (marketId: string, analytics: MarketAnalytics) => void;
  addArbitrageOpportunity: (opportunity: ArbitrageOpportunity) => void;
  addVolumeSpike: (spike: VolumeSpike) => void;
  addPriceMovement: (movement: PriceMovement) => void;
  clearOpportunities: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedMarket: (marketId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string | null) => void;
  setSortBy: (sortBy: 'volume' | 'liquidity' | 'activity' | 'recent') => void;
  
  // Computed getters
  getMarket: (marketId: string) => PolymarketMarket | undefined;
  getFilteredMarkets: () => PolymarketMarket[];
  getTrendingMarkets: (limit?: number) => PolymarketMarket[];
  getMarketsByCategory: (category: string) => PolymarketMarket[];
}

export const useMarketStore = create<MarketState>((set, get) => ({
  // Initial state
  markets: new Map(),
  analytics: new Map(),
  arbitrageOpportunities: [],
  volumeSpikes: [],
  priceMovements: [],
  loading: false,
  error: null,
  lastUpdated: 0,
  selectedMarketId: null,
  searchQuery: '',
  categoryFilter: null,
  sortBy: 'volume',

  // Actions
  setMarkets: (markets) => {
    const marketMap = new Map<string, PolymarketMarket>();
    markets.forEach(market => {
      marketMap.set(market.id, market);
    });
    
    set({
      markets: marketMap,
      lastUpdated: Date.now(),
      loading: false,
    });
  },

  updateMarket: (market) => {
    set((state) => {
      const newMarkets = new Map(state.markets);
      newMarkets.set(market.id, market);
      
      return {
        markets: newMarkets,
        lastUpdated: Date.now(),
      };
    });
  },

  setAnalytics: (marketId, analytics) => {
    set((state) => {
      const newAnalytics = new Map(state.analytics);
      newAnalytics.set(marketId, analytics);
      
      return { analytics: newAnalytics };
    });
  },

  addArbitrageOpportunity: (opportunity) => {
    set((state) => {
      // Check if this opportunity already exists (deduplicate by marketId and recent time)
      const exists = state.arbitrageOpportunities.some(
        opp => opp.marketId === opportunity.marketId && 
               (opportunity.detectedAt - opp.detectedAt) < 30000 // Within 30 seconds
      );
      
      if (exists) return state;
      
      return {
        arbitrageOpportunities: [opportunity, ...state.arbitrageOpportunities].slice(0, 50),
      };
    });
  },

  addVolumeSpike: (spike) => {
    set((state) => {
      // Check if this spike already exists (deduplicate by marketId and recent time)
      const exists = state.volumeSpikes.some(
        s => s.marketId === spike.marketId && 
             (spike.detectedAt - s.detectedAt) < 30000 // Within 30 seconds
      );
      
      if (exists) return state;
      
      return {
        volumeSpikes: [spike, ...state.volumeSpikes].slice(0, 50),
      };
    });
  },

  addPriceMovement: (movement) => {
    set((state) => {
      // Check if this movement already exists (deduplicate by marketId and recent time)
      const exists = state.priceMovements.some(
        m => m.marketId === movement.marketId && 
             (movement.detectedAt - m.detectedAt) < 30000 // Within 30 seconds
      );
      
      if (exists) return state;
      
      return {
        priceMovements: [movement, ...state.priceMovements].slice(0, 50),
      };
    });
  },

  clearOpportunities: () => {
    set({
      arbitrageOpportunities: [],
      volumeSpikes: [],
      priceMovements: [],
    });
  },

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),

  setSelectedMarket: (marketId) => set({ selectedMarketId: marketId }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setCategoryFilter: (category) => set({ categoryFilter: category }),

  setSortBy: (sortBy) => set({ sortBy }),

  // Computed getters
  getMarket: (marketId) => {
    return get().markets.get(marketId);
  },

  getFilteredMarkets: () => {
    const { markets, searchQuery, categoryFilter, sortBy } = get();
    
    let filtered = Array.from(markets.values());

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(market =>
        market.question.toLowerCase().includes(query) ||
        market.description?.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter(market =>
        market.category === categoryFilter ||
        market.tags?.includes(categoryFilter)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'volume':
          return parseFloat(b.volume || '0') - parseFloat(a.volume || '0');
        case 'liquidity':
          return parseFloat(b.liquidity || '0') - parseFloat(a.liquidity || '0');
        case 'activity':
          const aActivity = parseFloat(a.volume24hr || a.volume || '0');
          const bActivity = parseFloat(b.volume24hr || b.volume || '0');
          return bActivity - aActivity;
        case 'recent':
          return new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  },

  getTrendingMarkets: (limit = 10) => {
    const markets = Array.from(get().markets.values());
    
    return markets
      .filter(m => m.active && !m.closed)
      .sort((a, b) => {
        const aVolume = parseFloat(a.volume24hr || a.volume || '0');
        const bVolume = parseFloat(b.volume24hr || b.volume || '0');
        return bVolume - aVolume;
      })
      .slice(0, limit);
  },

  getMarketsByCategory: (category) => {
    const markets = Array.from(get().markets.values());
    
    return markets.filter(market =>
      market.category === category ||
      market.tags?.includes(category)
    );
  },
}));
