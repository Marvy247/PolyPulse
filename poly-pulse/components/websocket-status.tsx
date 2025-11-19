'use client';

import { useEffect, useState } from 'react';
import { useWebSocket } from '@/lib/hooks/use-markets';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Wifi, WifiOff } from 'lucide-react';

export function WebSocketStatus() {
  const { connected, client } = useWebSocket();
  const [updateCount, setUpdateCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    if (!connected) return;

    const handleUpdate = () => {
      setUpdateCount(prev => prev + 1);
      setLastUpdate(new Date());
    };

    // Listen to all event types
    client.on('market', handleUpdate);
    client.on('price', handleUpdate);
    client.on('trade', handleUpdate);
    client.on('book', handleUpdate);

    return () => {
      client.off('market', handleUpdate);
      client.off('price', handleUpdate);
      client.off('trade', handleUpdate);
      client.off('book', handleUpdate);
    };
  }, [connected, client]);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant={connected ? 'default' : 'outline'} 
            className="flex items-center gap-2 cursor-help"
          >
            {connected ? (
              <>
                <Wifi className="h-3 w-3" />
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                WebSocket
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" />
                Disconnected
              </>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          {connected ? (
            <div className="text-xs">
              <p className="font-semibold mb-1">Connected to Polymarket</p>
              <p>{updateCount} updates received</p>
              {lastUpdate && (
                <p className="text-gray-400">
                  Last: {lastUpdate.toLocaleTimeString()}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs">WebSocket disconnected</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
