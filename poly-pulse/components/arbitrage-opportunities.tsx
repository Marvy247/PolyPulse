'use client';

import { useMarketStore } from '@/lib/stores/market-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function ArbitrageOpportunities() {
  const opportunities = useMarketStore(state => state.arbitrageOpportunities);

  if (opportunities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-600" />
            Arbitrage Opportunities
          </CardTitle>
          <CardDescription>
            No arbitrage opportunities detected at the moment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">
            The system scans all markets for YES + NO price discrepancies. Check back soon!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-orange-600" />
          Arbitrage Opportunities
        </CardTitle>
        <CardDescription>
          {opportunities.length} {opportunities.length === 1 ? 'opportunity' : 'opportunities'} detected
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {opportunities.slice(0, 10).map((opp, index) => (
          <div
            key={`${opp.marketId}-${opp.detectedAt}-${index}`}
            className="border dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-medium text-sm mb-2 dark:text-white">
                  {opp.market.question}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                  {opp.details}
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Badge variant="outline" className="text-xs">
                    {opp.type.replace(/_/g, ' ').toUpperCase()}
                  </Badge>
                  <span>
                    {formatDistanceToNow(opp.detectedAt, { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  +{opp.expectedProfit.toFixed(2)}%
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Expected Profit</p>
                <a
                  href={`https://polymarket.com/event/${opp.market.marketSlug || opp.marketId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View Market <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
