'use client';

import { useEffect, useState } from 'react';
import { useWebSocket } from '@/lib/hooks/use-markets';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface MarketUpdate {
  id: string;
  type: 'price' | 'trade' | 'book';
  marketId?: string;
  message: string;
  timestamp: Date;
  direction?: 'up' | 'down';
}

export function MarketUpdatesFeed() {
  const { connected, client } = useWebSocket();
  const [updates, setUpdates] = useState<MarketUpdate[]>([]);

  useEffect(() => {
    if (!connected) return;

    const handlePriceUpdate = (data: any) => {
      const update: MarketUpdate = {
        id: `price-${Date.now()}`,
        type: 'price',
        marketId: data.market,
        message: `Price update: ${data.asset_id?.slice(0, 8)}... → $${parseFloat(data.price || 0).toFixed(3)}`,
        timestamp: new Date(),
        direction: Math.random() > 0.5 ? 'up' : 'down',
      };
      setUpdates(prev => [update, ...prev].slice(0, 50));
    };

    const handleTradeUpdate = (data: any) => {
      const update: MarketUpdate = {
        id: `trade-${Date.now()}`,
        type: 'trade',
        marketId: data.market,
        message: `Trade: ${data.side} ${parseFloat(data.size || 0).toFixed(2)} @ $${parseFloat(data.price || 0).toFixed(3)}`,
        timestamp: new Date(),
      };
      setUpdates(prev => [update, ...prev].slice(0, 50));
    };

    const handleBookUpdate = (data: any) => {
      const update: MarketUpdate = {
        id: `book-${Date.now()}`,
        type: 'book',
        marketId: data.market,
        message: `Order book updated`,
        timestamp: new Date(),
      };
      setUpdates(prev => [update, ...prev].slice(0, 50));
    };

    const handleMarketUpdate = (data: any) => {
      const update: MarketUpdate = {
        id: `market-${Date.now()}`,
        type: 'price',
        message: `Market data updated`,
        timestamp: new Date(),
      };
      setUpdates(prev => [update, ...prev].slice(0, 50));
    };

    client.on('price', handlePriceUpdate);
    client.on('trade', handleTradeUpdate);
    client.on('book', handleBookUpdate);
    client.on('market', handleMarketUpdate);

    return () => {
      client.off('price', handlePriceUpdate);
      client.off('trade', handleTradeUpdate);
      client.off('book', handleBookUpdate);
      client.off('market', handleMarketUpdate);
    };
  }, [connected, client]);

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-gray-400" />
            Live Updates
          </CardTitle>
          <CardDescription>
            WebSocket disconnected
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">
            Waiting for connection to receive real-time updates...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-green-600" />
          Live Updates
          <Badge variant="outline" className="ml-auto">
            {updates.length} updates
          </Badge>
        </CardTitle>
        <CardDescription>
          Real-time market activity stream
        </CardDescription>
      </CardHeader>
      <CardContent>
        {updates.length === 0 ? (
          <p className="text-sm text-gray-500">
            Waiting for updates...
          </p>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {updates.map((update) => (
              <div
                key={update.id}
                className="flex items-start gap-2 p-2 rounded border border-gray-100 hover:bg-gray-50 transition-colors text-xs"
              >
                <div className="mt-0.5">
                  {update.type === 'price' && update.direction === 'up' && (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  )}
                  {update.type === 'price' && update.direction === 'down' && (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  {update.type === 'trade' && (
                    <Activity className="h-4 w-4 text-blue-600" />
                  )}
                  {update.type === 'book' && (
                    <Activity className="h-4 w-4 text-gray-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900">{update.message}</p>
                  <p className="text-gray-500 text-xs">
                    {formatDistanceToNow(update.timestamp, { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
