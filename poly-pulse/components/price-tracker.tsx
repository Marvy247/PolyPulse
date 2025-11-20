'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, ExternalLink, Activity } from 'lucide-react';
import { useMarketStore } from '@/lib/stores/market-store';
import { formatDistanceToNow } from 'date-fns';

export function PriceTracker() {
  const priceMovements = useMarketStore(state => state.priceMovements);
  const marketMap = useMarketStore(state => state.markets);
  const markets = useMemo(() => Array.from(marketMap.values()), [marketMap]);

  // Calculate price movement stats
  const upwardMovements = priceMovements.filter(m => m.direction === 'up').length;
  const downwardMovements = priceMovements.filter(m => m.direction === 'down').length;
  const avgChange = priceMovements.length > 0 
    ? priceMovements.reduce((sum, m) => sum + Math.abs(m.priceChange), 0) / priceMovements.length 
    : 0;

  // Get markets with recent significant changes
  const recentChanges = [...priceMovements]
    .sort((a, b) => b.detectedAt - a.detectedAt)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Price Movement Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Upward Movements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {upwardMovements}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Bullish price changes (5%+)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Downward Movements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">
              {downwardMovements}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Bearish price changes (5%+)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Total Movements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {priceMovements.length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Avg: {avgChange > 0 ? `${avgChange.toFixed(1)}%` : 'N/A'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Price Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Significant Price Movements
          </CardTitle>
          <CardDescription>
            Markets with price changes exceeding 1% threshold (tracking every 30 seconds)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentChanges.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No price movements detected yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                System monitors for changes &gt;1% in 30-second intervals. Price movements will appear after the first data refresh.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentChanges.map((movement, index) => {
                const currentPrice = parseFloat(movement.market.outcomePrices?.[0] || '0');
                const isUp = movement.direction === 'up';
                
                return (
                  <div
                    key={`${movement.marketId}-${movement.detectedAt}-${index}`}
                    className="border dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {isUp ? (
                            <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                          ) : (
                            <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                          )}
                          <h3 className="font-medium text-sm dark:text-white">
                            {movement.market.question}
                          </h3>
                        </div>
                        
                        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400 mb-2">
                          <span>Current Price: {(currentPrice * 100).toFixed(1)}%</span>
                          <Badge variant="outline" className="text-xs">
                            {movement.market.category || 'Uncategorized'}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                          <span>{formatDistanceToNow(movement.detectedAt, { addSuffix: true })}</span>
                          <span>•</span>
                          <span>Timeframe: {(movement.timeframe / 60000).toFixed(0)} min</span>
                        </div>
                      </div>
                      
                      <div className="text-right flex-shrink-0">
                        <div className={`text-2xl font-bold mb-1 ${
                          isUp 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {isUp ? '+' : ''}{movement.priceChange.toFixed(1)}%
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          Price {isUp ? 'Increase' : 'Decrease'}
                        </p>
                        <a
                          href={`https://polymarket.com/event/${movement.market.marketSlug || movement.marketId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          View Market <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                    
                    {/* Price change visualization */}
                    <div className="mt-3">
                      <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${
                            isUp 
                              ? 'bg-gradient-to-r from-green-500 to-green-600' 
                              : 'bg-gradient-to-r from-red-500 to-red-600'
                          }`}
                          style={{ 
                            width: `${Math.min(Math.abs(movement.priceChange) * 2, 100)}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
