import { useEffect, useRef, useState } from 'react';
import { isPagesDemoMode } from '../api/client';

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const STREAM_URL = rawApiBase ? `${rawApiBase}/api/realtime/stream` : '/api/realtime/stream';

const EVENT_TYPES = [
  'PRODUCT_CREATED',
  'PRODUCT_UPDATED',
  'PRODUCT_DELETED',
  'CATEGORY_UPDATED',
  'ORDER_CREATED',
  'ORDER_STATUS_UPDATED',
  'PAYMENT_COMPLETED',
  'PAYMENT_STATUS_UPDATED'
];

export function useRealtimeStatus() {
  const [connected, setConnected] = useState(isPagesDemoMode);

  useEffect(() => {
    if (isPagesDemoMode) {
      setConnected(true);
      return undefined;
    }
    const es = new EventSource(STREAM_URL);
    es.onopen = () => setConnected(true);
    es.addEventListener('CONNECTED', () => setConnected(true));
    es.onerror = () => setConnected(false);
    return () => es.close();
  }, []);

  return connected;
}

export function useRealtimeEvents(eventTypes, onEvent) {
  const callbackRef = useRef(onEvent);
  callbackRef.current = onEvent;
  const typesKey = (eventTypes || EVENT_TYPES).join(',');

  useEffect(() => {
    if (isPagesDemoMode) return undefined;
    const list = typesKey.split(',').filter(Boolean);
    const es = new EventSource(STREAM_URL);

    const handler = (event) => {
      try {
        const data = JSON.parse(event.data);
        callbackRef.current?.(data);
      } catch {
        callbackRef.current?.({ type: event.type });
      }
    };

    list.forEach((type) => es.addEventListener(type, handler));
    return () => {
      list.forEach((type) => es.removeEventListener(type, handler));
      es.close();
    };
  }, [typesKey]);
}
