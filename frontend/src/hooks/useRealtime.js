import { useEffect, useRef, useState } from 'react';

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
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource('/api/realtime/stream');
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
    const list = typesKey.split(',').filter(Boolean);
    const es = new EventSource('/api/realtime/stream');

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
