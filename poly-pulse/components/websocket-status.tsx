'use client';

import { Badge } from '@/components/ui/badge';
import { WifiOff } from 'lucide-react';

export function WebSocketStatus() {
  // Simplified: just show status without tracking updates
  // WebSocket is optional for MVP, so we show it as disconnected
  const connected = false;

  return (
    <Badge
      variant={connected ? 'default' : 'outline'}
      className="flex items-center gap-2"
      title="Polling mode (30s refresh) - Real-time updates via API polling"
    >
      <WifiOff className="h-3 w-3" />
      Disconnected
    </Badge>
  );
}
