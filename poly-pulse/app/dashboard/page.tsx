'use client';

import { useEffect, useState } from 'react';
import { useMarkets, useArbitrageDetector } from '@/lib/hooks/use-markets';
import { useMarketStore } from '@/lib/stores/market-store';
import { Activity, TrendingUp, AlertCircle, Zap, BarChart3, DollarSign, Layers } from 'lucide-react';
import { PolyPulseLogoHex } from '@/components/polypulse-logo-alt';
import { ArbitrageOpportunities } from '@/components/arbitrage-opportunities';
import { MarketAlerts } from '@/components/market-alerts';
import { WebSocketStatus } from '@/components/websocket-status';
import { MarketUpdatesFeed } from '@/components/market-updates-feed';
import { MarketAnalyticsPanel } from '@/components/market-analytics-panel';
import { VolumeAnalysis } from '@/components/volume-analysis';
import { PriceTracker } from '@/components/price-tracker';
import { DashboardSkeleton } from '@/components/loading-skeleton';
import { ThemeToggle } from '@/components/theme-toggle';

type ViewMode = 'overview' | 'analytics' | 'volume' | 'price' | 'arbitrage';

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  
  const { data: markets, isLoading, error } = useMarkets({ 
    limit: 100,
    autoRefresh: true,
    refreshInterval: 30000 
  });

  const arbitrageOpportunities = useMarketStore(state => state.arbitrageOpportunities);
  const volumeSpikes = useMarketStore(state => state.volumeSpikes);
  const priceMovements = useMarketStore(state => state.priceMovements);

  // Detect arbitrage opportunities
  useArbitrageDetector(markets || []);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Markets</h2>
          <p className="text-gray-600 mb-4">
            Unable to fetch market data from Polymarket. Please check your connection and try again.
          </p>
          <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
            <p className="text-sm text-red-800 font-mono break-all">
              {String(error)}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const totalVolume = markets?.reduce((sum, m) => sum + parseFloat(m.volume || '0'), 0) || 0;
  const activeMarkets = markets?.filter(m => m.active && !m.closed).length || 0;
  const totalOpportunities = arbitrageOpportunities.length + volumeSpikes.length + priceMovements.length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <PolyPulseLogoHex size={40} animated={true} />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">PolyPulse</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Professional Trading Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <WebSocketStatus />
              <ThemeToggle />
            </div>
          </div>
          
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            <button
              onClick={() => setViewMode('overview')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                viewMode === 'overview'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Layers className="h-4 w-4" />
              Overview
            </button>
            <button
              onClick={() => setViewMode('analytics')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                viewMode === 'analytics'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Market Analytics
            </button>
            <button
              onClick={() => setViewMode('volume')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                viewMode === 'volume'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Activity className="h-4 w-4" />
              Volume Analysis
            </button>
            <button
              onClick={() => setViewMode('price')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                viewMode === 'price'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              Price Tracking
            </button>
            <button
              onClick={() => setViewMode('arbitrage')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                viewMode === 'arbitrage'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <DollarSign className="h-4 w-4" />
              Arbitrage
            </button>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {viewMode === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-gray-900/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active Markets</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{activeMarkets}</p>
                  </div>
                  <Activity className="h-12 w-12 text-blue-600 dark:text-blue-400" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-gray-900/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Volume</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      ${(totalVolume / 1000000).toFixed(1)}M
                    </p>
                  </div>
                  <TrendingUp className="h-12 w-12 text-green-600 dark:text-green-400" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-gray-900/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Opportunities</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{totalOpportunities}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {volumeSpikes.length} volume, {priceMovements.length} price alerts
                    </p>
                  </div>
                  <AlertCircle className="h-12 w-12 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </div>

            {/* Opportunities Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <ArbitrageOpportunities />
              <MarketAlerts />
            </div>
          </>
        )}

        {/* Market Analytics Tab */}
        {viewMode === 'analytics' && markets && (
          <MarketAnalyticsPanel markets={markets} />
        )}

        {/* Volume Analysis Tab */}
        {viewMode === 'volume' && (
          <VolumeAnalysis />
        )}

        {/* Price Tracking Tab */}
        {viewMode === 'price' && (
          <PriceTracker />
        )}

        {/* Arbitrage Tab */}
        {viewMode === 'arbitrage' && (
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                About Arbitrage Detection
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Polymarket markets are highly efficient. True arbitrage opportunities (where YES + NO prices deviate from $1.00) 
                are extremely rare due to automated market makers and professional arbitrage bots. This system continuously monitors 
                all markets and will alert you immediately if any opportunities arise.
              </p>
            </div>
            <ArbitrageOpportunities />
          </div>
        )}

        {/* Markets List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow dark:shadow-gray-900/50">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Trending Markets</h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {markets?.slice(0, 10).map((market) => {
              // Try multiple sources for price data
              let yesPrice: number | null = null;
              
              // First, try outcomePrices array
              if (market.outcomePrices && Array.isArray(market.outcomePrices) && market.outcomePrices[0]) {
                yesPrice = parseFloat(market.outcomePrices[0]);
              }
              // Fallback to lastTradePrice
              else if ((market as any).lastTradePrice !== undefined && (market as any).lastTradePrice !== null) {
                yesPrice = typeof (market as any).lastTradePrice === 'number' 
                  ? (market as any).lastTradePrice 
                  : parseFloat((market as any).lastTradePrice);
              }
              // Fallback to bestBid
              else if ((market as any).bestBid !== undefined && (market as any).bestBid !== null) {
                yesPrice = typeof (market as any).bestBid === 'number'
                  ? (market as any).bestBid
                  : parseFloat((market as any).bestBid);
              }
              
              const volume = parseFloat(market.volume || '0');

              return (
                <div key={market.id} className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                        {market.question}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          ${(volume / 1000).toFixed(1)}K volume
                        </span>
                        {market.category && (
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">
                            {market.category}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ml-4 text-right">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {yesPrice !== null && !isNaN(yesPrice) ? `${(yesPrice * 100).toFixed(1)}%` : 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">YES price</div>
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
