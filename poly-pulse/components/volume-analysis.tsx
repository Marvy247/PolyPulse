'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, ExternalLink, Activity, AlertTriangle } from 'lucide-react';
import { useMarketStore } from '@/lib/stores/market-store';
import { formatDistanceToNow } from 'date-fns';

export function VolumeAnalysis() {
  const volumeSpikes = useMarketStore(state => state.volumeSpikes);
  const marketMap = useMarketStore(state => state.markets);
  const markets = useMemo(() => Array.from(marketMap.values()), [marketMap]);

  // Calculate volume insights
  
  const totalMarkets = markets.length;
  const highVolumeMarkets = markets.filter(m => parseFloat(m.volume24hr || '0') > 100000).length;
  const avgVolume = markets.reduce((sum, m) => sum + parseFloat(m.volume24hr || m.volume || '0'), 0) / totalMarkets;

  return (
    <div className="space-y-6">
      {/* Volume Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Volume Spikes Detected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {volumeSpikes.length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Markets with unusual activity
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              High Volume Markets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {highVolumeMarkets}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              &gt;$100K in 24h volume
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Average 24h Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
              ${(avgVolume / 1000).toFixed(1)}K
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Across all markets
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Volume Spikes List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            Volume Spike Alerts
          </CardTitle>
          <CardDescription>
            Markets experiencing significantly higher than average trading volume
          </CardDescription>
        </CardHeader>
        <CardContent>
          {volumeSpikes.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No volume spikes detected at the moment
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                System monitors for activity 2.5x above category average
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {volumeSpikes.slice(0, 10).map((spike, index) => {
                const price = parseFloat(spike.market.outcomePrices?.[0] || '0');
                
                return (
                  <div
                    key={`${spike.marketId}-${spike.detectedAt}-${index}`}
                    className="border dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-medium text-sm mb-2 dark:text-white">
                          {spike.market.question}
                        </h3>
                        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400 mb-2">
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Current: ${(spike.currentVolume / 1000).toFixed(1)}K
                          </span>
                          <span>Avg: ${(spike.averageVolume / 1000).toFixed(1)}K</span>
                          <Badge variant="outline" className="text-xs">
                            {spike.market.category || 'Uncategorized'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                          <span>YES Price: {(price * 100).toFixed(1)}%</span>
                          <span>•</span>
                          <span>{formatDistanceToNow(spike.detectedAt, { addSuffix: true })}</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-1">
                          {spike.spikePercentage.toFixed(0)}%
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Above Average</p>
                        <a
                          href={`https://polymarket.com/event/${spike.market.marketSlug || spike.marketId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          View Market <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                    
                    {/* Volume spike visualization */}
                    <div className="mt-3">
                      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-orange-500 to-red-500" 
                          style={{ 
                            width: `${Math.min((spike.currentVolume / (spike.averageVolume * 5)) * 100, 100)}%` 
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
