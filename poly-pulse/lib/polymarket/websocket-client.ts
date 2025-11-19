// Polymarket WebSocket Client for Real-Time Data

import { POLYMARKET_CONFIG } from './config';
import type { WSMessage, MarketSubscription } from '@/types/polymarket';

export type WSEventType = 'market' | 'book' | 'trade' | 'price';
export type WSEventHandler = (data: any) => void;

export class PolymarketWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private eventHandlers: Map<WSEventType, Set<WSEventHandler>> = new Map();
  private subscriptions: Set<string> = new Set();
  private isConnecting = false;
  private shouldReconnect = true;

  constructor() {
    this.initializeEventHandlers();
  }

  private initializeEventHandlers() {
    const eventTypes: WSEventType[] = ['market', 'book', 'trade', 'price'];
    eventTypes.forEach(type => {
      this.eventHandlers.set(type, new Set());
    });
  }

  /**
   * Connect to Polymarket WebSocket
   */
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
      console.log('WebSocket already connected or connecting');
      return;
    }

    this.isConnecting = true;
    this.shouldReconnect = true;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(POLYMARKET_CONFIG.WS_URL);

        this.ws.onopen = () => {
          console.log('WebSocket connected to Polymarket');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.resubscribeAll();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.isConnecting = false;
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('WebSocket disconnected');
          this.isConnecting = false;
          this.stopHeartbeat();
          
          if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
            console.log(`Reconnecting in ${delay}ms... (attempt ${this.reconnectAttempts})`);
            setTimeout(() => this.connect(), delay);
          }
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect() {
    this.shouldReconnect = false;
    this.stopHeartbeat();
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.subscriptions.clear();
  }

  /**
   * Subscribe to market updates
   */
  subscribeToMarket(marketId: string, assetIds?: string[]) {
    const subscription = {
      type: 'subscribe',
      channel: 'market',
      market: marketId,
      assets_ids: assetIds || [],
    };

    this.send(subscription);
    this.subscriptions.add(JSON.stringify(subscription));
  }

  /**
   * Subscribe to multiple markets
   */
  subscribeToMarkets(marketIds: string[]) {
    marketIds.forEach(id => this.subscribeToMarket(id));
  }

  /**
   * Subscribe to order book updates
   */
  subscribeToOrderBook(tokenId: string) {
    const subscription = {
      type: 'subscribe',
      channel: 'book',
      token_id: tokenId,
    };

    this.send(subscription);
    this.subscriptions.add(JSON.stringify(subscription));
  }

  /**
   * Subscribe to trade updates
   */
  subscribeToTrades(tokenId: string) {
    const subscription = {
      type: 'subscribe',
      channel: 'trades',
      token_id: tokenId,
    };

    this.send(subscription);
    this.subscriptions.add(JSON.stringify(subscription));
  }

  /**
   * Unsubscribe from a channel
   */
  unsubscribe(channel: string, params?: Record<string, any>) {
    const unsubscription = {
      type: 'unsubscribe',
      channel,
      ...params,
    };

    this.send(unsubscription);
  }

  /**
   * Register event handler
   */
  on(eventType: WSEventType, handler: WSEventHandler) {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.add(handler);
    }
  }

  /**
   * Unregister event handler
   */
  off(eventType: WSEventType, handler: WSEventHandler) {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  /**
   * Remove all handlers for an event type
   */
  removeAllHandlers(eventType?: WSEventType) {
    if (eventType) {
      this.eventHandlers.get(eventType)?.clear();
    } else {
      this.eventHandlers.forEach(handlers => handlers.clear());
    }
  }

  /**
   * Get connection status
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Send message to WebSocket
   */
  private send(data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket not connected, message not sent:', data);
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(data: string) {
    try {
      const message = JSON.parse(data);
      
      // Handle different message types
      if (message.type === 'market') {
        this.emit('market', message.data);
      } else if (message.type === 'book') {
        this.emit('book', message.data);
      } else if (message.type === 'trade') {
        this.emit('trade', message.data);
      } else if (message.type === 'price') {
        this.emit('price', message.data);
      } else if (message.type === 'pong') {
        // Heartbeat response
      } else {
        console.log('Unknown message type:', message);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  /**
   * Emit event to all registered handlers
   */
  private emit(eventType: WSEventType, data: any) {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in ${eventType} handler:`, error);
        }
      });
    }
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, 30000); // Send ping every 30 seconds
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Resubscribe to all channels after reconnection
   */
  private resubscribeAll() {
    this.subscriptions.forEach(subscription => {
      try {
        const sub = JSON.parse(subscription);
        this.send(sub);
      } catch (error) {
        console.error('Error resubscribing:', error);
      }
    });
  }
}

// Export singleton instance
export const wsClient = new PolymarketWebSocket();
