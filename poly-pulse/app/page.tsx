'use client';

import { useEffect } from 'react';
import { useMarkets, useArbitrageDetector } from '@/lib/hooks/use-markets';
import { useMarketStore } from '@/lib/stores/market-store';
import { Activity, TrendingUp, AlertCircle, Zap } from 'lucide-react';
import { ArbitrageOpportunities } from '@/components/arbitrage-opportunities';
import { MarketAlerts } from '@/components/market-alerts';
import { RealTimeIndicator } from '@/components/real-time-indicator';

export default function Home() {
  const { data: markets, isLoading, error } = useMarkets({ 
    limit: 100,
    autoRefresh: true,
    refreshInterval: 30000 
  });

  const arbitrageOpportunities = useMarketStore(state => state.arbitrageOpportunities);
  const volumeSpikes = useMarketStore(state => state.volumeSpikes);
  const priceMovements = useMarketStore(state => state.priceMovements);
  const lastUpdated = useMarketStore(state => state.lastUpdated);

  // Detect arbitrage opportunities
  useArbitrageDetector(markets || []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading markets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center text-red-600">
          <AlertCircle className="h-12 w-12 mx-auto mb-4" />
          <p>Error loading markets: {String(error)}</p>
        </div>
      </div>
    );
  }

  const totalVolume = markets?.reduce((sum, m) => sum + parseFloat(m.volume || '0'), 0) || 0;
  const activeMarkets = markets?.filter(m => m.active && !m.closed).length || 0;
  const totalOpportunities = arbitrageOpportunities.length + volumeSpikes.length + priceMovements.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">PolyPulse</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                Real-Time Polymarket Intelligence
              </span>
              <RealTimeIndicator lastUpdated={lastUpdated} refreshInterval={30000} />
            </div>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Markets</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{activeMarkets}</p>
              </div>
              <Activity className="h-12 w-12 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Volume</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  ${(totalVolume / 1000000).toFixed(1)}M
                </p>
              </div>
              <TrendingUp className="h-12 w-12 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Opportunities</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{totalOpportunities}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {arbitrageOpportunities.length} arbitrage, {volumeSpikes.length + priceMovements.length} alerts
                </p>
              </div>
              <AlertCircle className="h-12 w-12 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Opportunities Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ArbitrageOpportunities />
          <MarketAlerts />
        </div>

        {/* Markets List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Trending Markets</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {markets?.slice(0, 10).map((market) => {
              const yesPrice = parseFloat(market.outcomePrices?.[0] || '0');
              const volume = parseFloat(market.volume || '0');

              return (
                <div key={market.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 mb-1">
                        {market.question}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          ${(volume / 1000).toFixed(1)}K volume
                        </span>
                        {market.category && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                            {market.category}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ml-4 text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        {(yesPrice * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">YES price</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
