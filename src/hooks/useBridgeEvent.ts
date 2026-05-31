import { useEffect, useRef } from "react";
import type { BridgeResponse } from "@/bridge/core/transport";

type EventHandler = (payload: unknown) => void;
type MiniPlaceBridge = {
  __send?: (msgString: string) => void;
  __receive?: (response: BridgeResponse) => void;
  __event?: (event: string, payload: unknown) => void;
};

interface BridgeWindow extends Window {
  __miniplaceBridge?: MiniPlaceBridge;
}

const listeners = new Map<string, Set<EventHandler>>();

export function dispatchBridgeEvent(event: string, payload: unknown) {
  const set = listeners.get(event);
  if (set) set.forEach((fn) => fn(payload));
}

if (typeof window !== "undefined") {
  const bridgeWindow = window as BridgeWindow;
  bridgeWindow.__miniplaceBridge = {
    ...bridgeWindow.__miniplaceBridge,
    __event: (event: string, payload: unknown) => dispatchBridgeEvent(event, payload),
  };
}

export function useBridgeEvent(event: string, handler: EventHandler) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const fn: EventHandler = (p) => handlerRef.current(p);
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(fn);
    return () => {
      listeners.get(event)?.delete(fn);
    };
  }, [event]);
}
