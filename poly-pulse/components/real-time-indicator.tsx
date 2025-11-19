'use client';

import { useEffect, useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

interface RealTimeIndicatorProps {
  lastUpdated: number;
  refreshInterval?: number;
}

export function RealTimeIndicator({ lastUpdated, refreshInterval = 30000 }: RealTimeIndicatorProps) {
  const [secondsAgo, setSecondsAgo] = useState(0);

  useEffect(() => {
    // Skip if no valid lastUpdated time
    if (!lastUpdated || lastUpdated === 0) {
      setSecondsAgo(0);
      return;
    }

    const updateSeconds = () => {
      const seconds = Math.floor((Date.now() - lastUpdated) / 1000);
      setSecondsAgo(seconds);
    };

    updateSeconds();
    const interval = setInterval(updateSeconds, 1000);

    return () => clearInterval(interval);
  }, [lastUpdated]);

  // Don't show status if no data yet
  if (!lastUpdated || lastUpdated === 0) {
    return (
      <Badge variant="outline" className="flex items-center gap-2">
        <Activity className="h-3 w-3" />
        Waiting...
      </Badge>
    );
  }

  const getStatus = () => {
    if (secondsAgo < 5) return { text: 'Live', color: 'bg-green-500', pulse: true };
    if (secondsAgo < refreshInterval / 1000) return { text: 'Live', color: 'bg-green-500', pulse: false };
    if (secondsAgo < 60) return { text: 'Active', color: 'bg-yellow-500', pulse: false };
    return { text: 'Stale', color: 'bg-gray-500', pulse: false };
  };

  const status = getStatus();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="outline" className="flex items-center gap-2 cursor-help">
            <span className="relative flex h-2 w-2">
              {status.pulse && (
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${status.color} opacity-75`}></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${status.color}`}></span>
            </span>
            <Activity className="h-3 w-3" />
            {status.text}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">
            Last updated {secondsAgo}s ago
            <br />
            Refreshing every {refreshInterval / 1000}s
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
