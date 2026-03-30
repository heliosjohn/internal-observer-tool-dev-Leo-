import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';

const base =
  process.env.REACT_APP_BACKEND_API || 'http://127.0.0.1:5174';

type RealtimePayload = { resource?: string; action?: string };

/** Mark-read is silent UX (e.g. user clicks View on My Requests); still refresh lists via handler. */
function shouldShowToast(payload: RealtimePayload) {
  if (payload.action !== 'read') return true;
  const r = payload.resource;
  if (r === 'personal_request' || r === 'transaction_request') return false;
  return true;
}

export function useRealtime(handler: () => void, enabled: boolean) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const token = localStorage.getItem('access_token');
    if (!token) return;

    const socket = io(base, {
      transports: ['websocket', 'polling'],
      auth: { token },
    });

    socket.on('realtime', (payload: RealtimePayload) => {
      if (shouldShowToast(payload)) {
        toast.info(
          `${payload.resource || 'data'} ${payload.action || 'updated'}`,
          { autoClose: 2200 },
        );
      }
      handlerRef.current();
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled]);
}
