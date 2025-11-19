'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

export function MarketUpdatesFeed() {
  // Simplified: WebSocket is optional for MVP
  // For now, just show a message about polling-based updates
  const connected = false;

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
          <p className="text-sm text-gray-500 mb-3">
            Markets update automatically every 30 seconds via API polling.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2 rounded border border-gray-100 text-xs">
              <Activity className="h-4 w-4 text-blue-600" />
              <span className="text-gray-600">Auto-refresh: 30s interval</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded border border-gray-100 text-xs">
              <Activity className="h-4 w-4 text-green-600" />
              <span className="text-gray-600">Tracking: 100+ markets</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded border border-gray-100 text-xs">
              <Activity className="h-4 w-4 text-orange-600" />
              <span className="text-gray-600">Source: Polymarket Gamma API</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // This component is now simplified - WebSocket features are Phase 2
  return null;
}
