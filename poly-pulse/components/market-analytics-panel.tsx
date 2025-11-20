'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Activity, BarChart3, DollarSign, Zap } from 'lucide-react';
import type { PolymarketMarket } from '@/types/polymarket';

interface MarketAnalyticsPanelProps {
  markets: PolymarketMarket[];
}

export function MarketAnalyticsPanel({ markets }: MarketAnalyticsPanelProps) {
  // Calculate aggregate metrics
  const totalVolume = markets.reduce((sum, m) => sum + parseFloat(m.volume || '0'), 0);
  const total24hVolume = markets.reduce((sum, m) => sum + parseFloat(m.volume24hr || m.volume || '0'), 0);
  const avgLiquidity = markets.reduce((sum, m) => sum + parseFloat(m.liquidity || '0'), 0) / markets.length;
  
  // Price distribution analysis
  const priceRanges = {
    veryBullish: markets.filter(m => {
      const price = parseFloat(m.outcomePrices?.[0] || '0');
      return price >= 0.8;
    }).length,
    bullish: markets.filter(m => {
      const price = parseFloat(m.outcomePrices?.[0] || '0');
      return price >= 0.6 && price < 0.8;
    }).length,
    neutral: markets.filter(m => {
      const price = parseFloat(m.outcomePrices?.[0] || '0');
      return price >= 0.4 && price < 0.6;
    }).length,
    bearish: markets.filter(m => {
      const price = parseFloat(m.outcomePrices?.[0] || '0');
      return price >= 0.2 && price < 0.4;
    }).length,
    veryBearish: markets.filter(m => {
      const price = parseFloat(m.outcomePrices?.[0] || '0');
      return price < 0.2;
    }).length,
  };

  // Category volume breakdown
  const categoryVolumes = markets.reduce((acc, market) => {
    const category = market.category || 'Uncategorized';
    const volume = parseFloat(market.volume24hr || market.volume || '0');
    acc[category] = (acc[category] || 0) + volume;
    return acc;
  }, {} as Record<string, number>);

  const topCategories = Object.entries(categoryVolumes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Most active markets (by 24h volume)
  const mostActive = [...markets]
    .sort((a, b) => {
      const aVol = parseFloat(a.volume24hr || a.volume || '0');
      const bVol = parseFloat(b.volume24hr || b.volume || '0');
      return bVol - aVol;
    })
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ${(totalVolume / 1000000).toFixed(2)}M
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              All-time across {markets.length} markets
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              24h Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              ${(total24hVolume / 1000000).toFixed(2)}M
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Avg Liquidity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              ${(avgLiquidity / 1000).toFixed(1)}K
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Per market average
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Active Markets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {markets.filter(m => m.active && !m.closed).length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Currently trading
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Market Sentiment Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Market Sentiment Distribution
          </CardTitle>
          <CardDescription>
            Price distribution across all active markets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Very Bullish (80-100%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{priceRanges.veryBullish}</span>
                <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-600" 
                    style={{ width: `${(priceRanges.veryBullish / markets.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-400" />
                <span className="text-sm font-medium">Bullish (60-80%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{priceRanges.bullish}</span>
                <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-400" 
                    style={{ width: `${(priceRanges.bullish / markets.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium">Neutral (40-60%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{priceRanges.neutral}</span>
                <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gray-600" 
                    style={{ width: `${(priceRanges.neutral / markets.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-orange-400" />
                <span className="text-sm font-medium">Bearish (20-40%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{priceRanges.bearish}</span>
                <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-orange-400" 
                    style={{ width: `${(priceRanges.bearish / markets.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium">Very Bearish (0-20%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{priceRanges.veryBearish}</span>
                <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-600" 
                    style={{ width: `${(priceRanges.veryBearish / markets.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Categories by Volume */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              Top Categories (24h Volume)
            </CardTitle>
            <CardDescription>
              Highest trading activity by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCategories.map(([category, volume], index) => (
                <div key={category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{category}</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      ${(volume / 1000).toFixed(1)}K
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-blue-600" 
                      style={{ width: `${(volume / topCategories[0][1]) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Most Active Markets */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              Most Active Markets
            </CardTitle>
            <CardDescription>
              Top markets by 24h trading volume
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mostActive.map((market, index) => {
                const volume = parseFloat(market.volume24hr || market.volume || '0');
                const price = parseFloat(market.outcomePrices?.[0] || '0');
                
                return (
                  <div key={market.id} className="flex items-start gap-3 pb-3 border-b border-gray-200 dark:border-gray-700 last:border-0">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-xs">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {market.question}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          ${(volume / 1000).toFixed(1)}K
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          YES: {(price * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
