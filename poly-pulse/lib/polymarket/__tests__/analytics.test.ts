import { describe, it, expect } from 'vitest';
import { MarketAnalyzer } from '../analytics';
import type { PolymarketMarket } from '@/types/polymarket';

// Helper to create mock market
const createMockMarket = (overrides?: Partial<PolymarketMarket>): PolymarketMarket => ({
  id: 'test-market-1',
  question: 'Will Bitcoin reach $100k in 2024?',
  description: 'Test market',
  outcomes: ['Yes', 'No'],
  outcomePrices: ['0.45', '0.55'],
  volume: '100000',
  volume24hr: '50000',
  liquidity: '25000',
  endDate: '2024-12-31',
  active: true,
  closed: false,
  enableOrderBook: true,
  ...overrides,
});

describe('MarketAnalyzer', () => {
  describe('detectArbitrage', () => {
    it('should detect arbitrage when YES + NO prices do not equal 1.00', () => {
      const market = createMockMarket({
        outcomePrices: ['0.45', '0.50'], // Total = 0.95
      });

      const result = MarketAnalyzer.detectArbitrage(market);

      expect(result).not.toBeNull();
      expect(result?.type).toBe('yes_no_arbitrage');
      expect(result?.expectedProfit).toBeGreaterThan(0);
      expect(result?.marketId).toBe('test-market-1');
    });

    it('should not detect arbitrage when prices are balanced', () => {
      const market = createMockMarket({
        outcomePrices: ['0.48', '0.52'], // Total = 1.00
      });

      const result = MarketAnalyzer.detectArbitrage(market);

      expect(result).toBeNull();
    });

    it('should detect arbitrage with overpriced market', () => {
      const market = createMockMarket({
        outcomePrices: ['0.55', '0.50'], // Total = 1.05
      });

      const result = MarketAnalyzer.detectArbitrage(market);

      expect(result).not.toBeNull();
      expect(result?.expectedProfit).toBeLessThan(0);
    });

    it('should return null when outcome prices are missing', () => {
      const market = createMockMarket({
        outcomePrices: [],
      });

      const result = MarketAnalyzer.detectArbitrage(market);

      expect(result).toBeNull();
    });

    it('should handle edge case with only one outcome price', () => {
      const market = createMockMarket({
        outcomePrices: ['0.45'],
      });

      const result = MarketAnalyzer.detectArbitrage(market);

      expect(result).toBeNull();
    });
  });

  describe('detectVolumeSpike', () => {
    it('should detect volume spike when current volume exceeds threshold', () => {
      const market = createMockMarket({
        volume24hr: '100000',
      });

      const result = MarketAnalyzer.detectVolumeSpike(market, 40000, 2.0);

      expect(result).not.toBeNull();
      expect(result?.spikePercentage).toBeGreaterThan(100);
      expect(result?.currentVolume).toBe(100000);
      expect(result?.averageVolume).toBe(40000);
    });

    it('should not detect spike when volume is below threshold', () => {
      const market = createMockMarket({
        volume24hr: '40000',
      });

      const result = MarketAnalyzer.detectVolumeSpike(market, 40000, 2.0);

      expect(result).toBeNull();
    });

    it('should handle zero average volume', () => {
      const market = createMockMarket({
        volume24hr: '50000',
      });

      const result = MarketAnalyzer.detectVolumeSpike(market, 0, 2.0);

      expect(result).toBeNull();
    });

    it('should use custom threshold correctly', () => {
      const market = createMockMarket({
        volume24hr: '120000',
      });

      const result = MarketAnalyzer.detectVolumeSpike(market, 50000, 3.0);

      expect(result).toBeNull(); // 120k/50k = 2.4x, below 3.0 threshold
    });

    it('should detect spike with high threshold', () => {
      const market = createMockMarket({
        volume24hr: '200000',
      });

      const result = MarketAnalyzer.detectVolumeSpike(market, 50000, 3.0);

      expect(result).not.toBeNull();
      expect(result?.spikePercentage).toBeCloseTo(300, 0);
    });
  });

  describe('detectPriceMovement', () => {
    it('should detect upward price movement', () => {
      const market = createMockMarket({
        outcomePrices: ['0.60', '0.40'],
      });

      const result = MarketAnalyzer.detectPriceMovement(market, 0.50, 0.05);

      expect(result).not.toBeNull();
      expect(result?.direction).toBe('up');
      expect(result?.priceChange).toBeCloseTo(20, 0);
    });

    it('should detect downward price movement', () => {
      const market = createMockMarket({
        outcomePrices: ['0.30', '0.70'],
      });

      const result = MarketAnalyzer.detectPriceMovement(market, 0.50, 0.05);

      expect(result).not.toBeNull();
      expect(result?.direction).toBe('down');
      expect(result?.priceChange).toBeCloseTo(-40, 0);
    });

    it('should not detect movement below threshold', () => {
      const market = createMockMarket({
        outcomePrices: ['0.52', '0.48'],
      });

      const result = MarketAnalyzer.detectPriceMovement(market, 0.50, 0.05);

      expect(result).toBeNull();
    });

    it('should handle zero previous price', () => {
      const market = createMockMarket({
        outcomePrices: ['0.50', '0.50'],
      });

      const result = MarketAnalyzer.detectPriceMovement(market, 0, 0.05);

      expect(result).toBeNull();
    });

    it('should use custom threshold correctly', () => {
      const market = createMockMarket({
        outcomePrices: ['0.58', '0.42'],
      });

      const result = MarketAnalyzer.detectPriceMovement(market, 0.50, 0.20);

      expect(result).toBeNull(); // 16% change, below 20% threshold
    });
  });

  describe('calculateAnalytics', () => {
    it('should calculate basic analytics for a market', () => {
      const market = createMockMarket();

      const result = MarketAnalyzer.calculateAnalytics(market);

      expect(result).toHaveProperty('marketId', 'test-market-1');
      expect(result).toHaveProperty('spread');
      expect(result).toHaveProperty('liquidityScore');
      expect(result).toHaveProperty('lastUpdated');
      expect(result.liquidityScore).toBeGreaterThan(0);
      expect(result.liquidityScore).toBeLessThanOrEqual(100);
    });

    it('should calculate spread correctly', () => {
      const market = createMockMarket({
        outcomePrices: ['0.30', '0.70'],
      });

      const result = MarketAnalyzer.calculateAnalytics(market);

      expect(result.spread).toBeCloseTo(0.40, 2);
    });

    it('should handle markets with no liquidity', () => {
      const market = createMockMarket({
        volume: '0',
        liquidity: '0',
      });

      const result = MarketAnalyzer.calculateAnalytics(market);

      expect(result.liquidityScore).toBe(0);
    });
  });

  describe('rankMarkets', () => {
    it('should rank markets by volume', () => {
      const markets = [
        createMockMarket({ id: 'low', volume: '10000', volume24hr: '5000' }),
        createMockMarket({ id: 'high', volume: '100000', volume24hr: '50000' }),
        createMockMarket({ id: 'medium', volume: '50000', volume24hr: '25000' }),
      ];

      const ranked = MarketAnalyzer.rankMarkets(markets, 'volume');

      expect(ranked[0].id).toBe('high');
      expect(ranked[1].id).toBe('medium');
      expect(ranked[2].id).toBe('low');
    });

    it('should rank markets by liquidity', () => {
      const markets = [
        createMockMarket({ id: 'low', liquidity: '5000' }),
        createMockMarket({ id: 'high', liquidity: '50000' }),
        createMockMarket({ id: 'medium', liquidity: '25000' }),
      ];

      const ranked = MarketAnalyzer.rankMarkets(markets, 'liquidity');

      expect(ranked[0].id).toBe('high');
      expect(ranked[1].id).toBe('medium');
      expect(ranked[2].id).toBe('low');
    });

    it('should rank markets by arbitrage opportunity', () => {
      const markets = [
        createMockMarket({ id: 'no-arb', outcomePrices: ['0.50', '0.50'] }),
        createMockMarket({ id: 'big-arb', outcomePrices: ['0.40', '0.50'] }),
        createMockMarket({ id: 'small-arb', outcomePrices: ['0.47', '0.51'] }),
      ];

      const ranked = MarketAnalyzer.rankMarkets(markets, 'opportunity');

      expect(ranked[0].id).toBe('big-arb');
    });
  });

  describe('filterMarkets', () => {
    it('should filter by minimum volume', () => {
      const markets = [
        createMockMarket({ id: 'low', volume: '10000' }),
        createMockMarket({ id: 'high', volume: '100000' }),
      ];

      const filtered = MarketAnalyzer.filterMarkets(markets, { minVolume: 50000 });

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('high');
    });

    it('should filter by category', () => {
      const markets = [
        createMockMarket({ id: 'crypto', category: 'Crypto' }),
        createMockMarket({ id: 'politics', category: 'Politics' }),
        createMockMarket({ id: 'sports', category: 'Sports' }),
      ];

      const filtered = MarketAnalyzer.filterMarkets(markets, { 
        categories: ['Crypto', 'Politics'] 
      });

      expect(filtered).toHaveLength(2);
      expect(filtered.map(m => m.id)).toContain('crypto');
      expect(filtered.map(m => m.id)).toContain('politics');
    });

    it('should filter by active status', () => {
      const markets = [
        createMockMarket({ id: 'active', active: true, closed: false }),
        createMockMarket({ id: 'inactive', active: false, closed: true }),
      ];

      const filtered = MarketAnalyzer.filterMarkets(markets, { active: true });

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('active');
    });

    it('should apply multiple filters', () => {
      const markets = [
        createMockMarket({ id: 'match', volume: '100000', category: 'Crypto', active: true }),
        createMockMarket({ id: 'low-vol', volume: '10000', category: 'Crypto', active: true }),
        createMockMarket({ id: 'wrong-cat', volume: '100000', category: 'Politics', active: true }),
        createMockMarket({ id: 'inactive', volume: '100000', category: 'Crypto', active: false }),
      ];

      const filtered = MarketAnalyzer.filterMarkets(markets, {
        minVolume: 50000,
        categories: ['Crypto'],
        active: true,
      });

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('match');
    });
  });
});
