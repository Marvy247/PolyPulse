// Market Analytics and Intelligence Functions

import type {
  PolymarketMarket,
  MarketAnalytics,
  ArbitrageOpportunity,
  VolumeSpike,
  PriceMovement,
  OrderBookData,
} from '@/types/polymarket';

export class MarketAnalyzer {
  /**
   * Calculate market analytics metrics
   */
  static calculateAnalytics(
    market: PolymarketMarket,
    historicalData?: { price: number; volume: number; timestamp: number }[]
  ): MarketAnalytics {
    const priceChange24h = this.calculatePriceChange(market, historicalData);
    const volumeChange24h = this.calculateVolumeChange(market, historicalData);
    const spread = this.calculateSpread(market);
    const liquidityScore = this.calculateLiquidityScore(market);
    const momentum = this.calculateMomentum(historicalData);
    const volatility = this.calculateVolatility(historicalData);

    return {
      marketId: market.id,
      priceChange24h,
      volumeChange24h,
      spread,
      liquidityScore,
      momentum,
      volatility,
      lastUpdated: Date.now(),
    };
  }

  /**
   * Detect arbitrage opportunities
   */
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

  /**
   * Detect volume spikes
   */
  static detectVolumeSpike(
    market: PolymarketMarket,
    averageVolume: number,
    threshold: number = 2.0
  ): VolumeSpike | null {
    const currentVolume = parseFloat(market.volume24hr || market.volume || '0');
    
    if (averageVolume === 0) return null;
    
    const spikeRatio = currentVolume / averageVolume;
    
    if (spikeRatio >= threshold) {
      return {
        marketId: market.id,
        market,
        currentVolume,
        averageVolume,
        spikePercentage: ((spikeRatio - 1) * 100),
        detectedAt: Date.now(),
      };
    }

    return null;
  }

  /**
   * Detect significant price movements
   */
  static detectPriceMovement(
    market: PolymarketMarket,
    previousPrice: number,
    threshold: number = 0.05 // 5% change
  ): PriceMovement | null {
    const currentPrice = parseFloat(market.outcomePrices?.[0] || '0');
    
    if (previousPrice === 0) return null;
    
    const priceChange = (currentPrice - previousPrice) / previousPrice;
    
    if (Math.abs(priceChange) >= threshold) {
      return {
        marketId: market.id,
        market,
        priceChange: priceChange * 100,
        timeframe: 300000, // 5 minutes
        direction: priceChange > 0 ? 'up' : 'down',
        detectedAt: Date.now(),
      };
    }

    return null;
  }

  /**
   * Calculate price change over 24 hours
   */
  private static calculatePriceChange(
    market: PolymarketMarket,
    historicalData?: { price: number; timestamp: number }[]
  ): number {
    if (!historicalData || historicalData.length === 0) return 0;

    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;
    
    const oldPrice = historicalData.find(d => d.timestamp <= dayAgo)?.price;
    const currentPrice = parseFloat(market.outcomePrices?.[0] || '0');
    
    if (!oldPrice || oldPrice === 0) return 0;
    
    return ((currentPrice - oldPrice) / oldPrice) * 100;
  }

  /**
   * Calculate volume change over 24 hours
   */
  private static calculateVolumeChange(
    market: PolymarketMarket,
    historicalData?: { volume: number; timestamp: number }[]
  ): number {
    if (!historicalData || historicalData.length === 0) return 0;

    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;
    
    const oldVolume = historicalData.find(d => d.timestamp <= dayAgo)?.volume || 0;
    const currentVolume = parseFloat(market.volume24hr || market.volume || '0');
    
    if (oldVolume === 0) return 0;
    
    return ((currentVolume - oldVolume) / oldVolume) * 100;
  }

  /**
   * Calculate bid-ask spread
   */
  private static calculateSpread(market: PolymarketMarket): number {
    if (!market.outcomePrices || market.outcomePrices.length < 2) return 0;
    
    // Spread is difference between YES and NO prices
    const yesPrice = parseFloat(market.outcomePrices[0]);
    const noPrice = parseFloat(market.outcomePrices[1]);
    
    return Math.abs(yesPrice - noPrice);
  }

  /**
   * Calculate liquidity score (0-100)
   */
  private static calculateLiquidityScore(market: PolymarketMarket): number {
    const volume = parseFloat(market.volume || '0');
    const liquidity = parseFloat(market.liquidity || '0');
    
    // Simple scoring based on volume and liquidity
    // Higher is better
    const volumeScore = Math.min(volume / 100000, 50); // Max 50 points
    const liquidityScore = Math.min(liquidity / 50000, 50); // Max 50 points
    
    return Math.round(volumeScore + liquidityScore);
  }

  /**
   * Calculate momentum indicator
   */
  private static calculateMomentum(
    historicalData?: { price: number; timestamp: number }[]
  ): number {
    if (!historicalData || historicalData.length < 2) return 0;

    const recentData = historicalData.slice(-10); // Last 10 data points
    
    let upMoves = 0;
    let downMoves = 0;
    
    for (let i = 1; i < recentData.length; i++) {
      if (recentData[i].price > recentData[i - 1].price) {
        upMoves++;
      } else if (recentData[i].price < recentData[i - 1].price) {
        downMoves++;
      }
    }
    
    return ((upMoves - downMoves) / (recentData.length - 1)) * 100;
  }

  /**
   * Calculate volatility (standard deviation of price changes)
   */
  private static calculateVolatility(
    historicalData?: { price: number }[]
  ): number {
    if (!historicalData || historicalData.length < 2) return 0;

    const prices = historicalData.map(d => d.price);
    const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
    
    const squaredDiffs = prices.map(price => Math.pow(price - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / prices.length;
    
    return Math.sqrt(variance);
  }

  /**
   * Rank markets by multiple criteria
   */
  static rankMarkets(
    markets: PolymarketMarket[],
    criteria: 'volume' | 'liquidity' | 'activity' | 'opportunity' = 'volume'
  ): PolymarketMarket[] {
    const scored = markets.map(market => {
      let score = 0;
      
      switch (criteria) {
        case 'volume':
          score = parseFloat(market.volume24hr || market.volume || '0');
          break;
        case 'liquidity':
          score = parseFloat(market.liquidity || '0');
          break;
        case 'activity':
          score = parseFloat(market.volume24hr || '0') * 0.7 + 
                  parseFloat(market.liquidity || '0') * 0.3;
          break;
        case 'opportunity':
          const arb = this.detectArbitrage(market);
          score = arb ? arb.expectedProfit : 0;
          break;
      }
      
      return { market, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .map(item => item.market);
  }

  /**
   * Filter markets by criteria
   */
  static filterMarkets(
    markets: PolymarketMarket[],
    filters: {
      minVolume?: number;
      minLiquidity?: number;
      maxSpread?: number;
      categories?: string[];
      active?: boolean;
    }
  ): PolymarketMarket[] {
    return markets.filter(market => {
      if (filters.minVolume && parseFloat(market.volume || '0') < filters.minVolume) {
        return false;
      }
      
      if (filters.minLiquidity && parseFloat(market.liquidity || '0') < filters.minLiquidity) {
        return false;
      }
      
      if (filters.maxSpread) {
        const spread = this.calculateSpread(market);
        if (spread > filters.maxSpread) return false;
      }
      
      if (filters.categories && filters.categories.length > 0) {
        if (!market.category || !filters.categories.includes(market.category)) {
          return false;
        }
      }
      
      if (filters.active !== undefined && market.active !== filters.active) {
        return false;
      }
      
      return true;
    });
  }
}
