'use client';

import { useMarketStore } from '@/lib/stores/market-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function MarketAlerts() {
  const volumeSpikes = useMarketStore(state => state.volumeSpikes);
  const priceMovements = useMarketStore(state => state.priceMovements);

  const allAlerts = [
    ...volumeSpikes.map(spike => ({
      type: 'volume_spike' as const,
      marketId: spike.marketId,
      market: spike.market,
      message: `Volume spike: ${spike.spikePercentage.toFixed(0)}% above average`,
      detectedAt: spike.detectedAt,
    })),
    ...priceMovements.map(movement => ({
      type: 'price_movement' as const,
      marketId: movement.marketId,
      market: movement.market,
      message: `Price ${movement.direction === 'up' ? 'increased' : 'decreased'} by ${Math.abs(movement.priceChange).toFixed(1)}%`,
      detectedAt: movement.detectedAt,
      direction: movement.direction,
    })),
  ].sort((a, b) => b.detectedAt - a.detectedAt);

  if (allAlerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            Market Alerts
          </CardTitle>
          <CardDescription>
            No alerts triggered
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">
            Real-time alerts for volume spikes and price movements will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-600" />
          Market Alerts
        </CardTitle>
        <CardDescription>
          {allAlerts.length} recent {allAlerts.length === 1 ? 'alert' : 'alerts'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {allAlerts.slice(0, 10).map((alert, idx) => (
          <div
            key={`${alert.marketId}-${alert.detectedAt}-${idx}`}
            className="flex items-start gap-3 p-3 rounded-lg border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="mt-0.5">
              {alert.type === 'volume_spike' && (
                <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              )}
              {alert.type === 'price_movement' && alert.direction === 'up' && (
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              )}
              {alert.type === 'price_movement' && alert.direction === 'down' && (
                <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium mb-1 dark:text-white">
                {alert.market.question}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                {alert.message}
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {alert.type === 'volume_spike' ? 'Volume' : 'Price'}
                </Badge>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDistanceToNow(alert.detectedAt, { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
