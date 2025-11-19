'use client';

import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

export function WebSocketStatus() {
  // Simplified: just show status without tracking updates
  // Using API polling mode for reliable data updates
  return (
    <Badge
      variant="outline"
      className="flex items-center gap-2 border-green-500 text-green-600"
      title="Polling mode (30s refresh) - Real-time updates via API polling"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
      </span>
      <Activity className="h-3 w-3" />
      Polling Mode
    </Badge>
  );
}
