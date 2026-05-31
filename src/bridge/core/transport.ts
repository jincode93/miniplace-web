export interface BridgeRequest {
  id: string;
  action: string;
  payload: unknown;
}

export interface BridgeResponse<T = unknown> {
  id: string;
  ok: boolean;
  result?: T;
  error?: { code: string; message: string };
}

interface MiniPlaceBridge {
  __send?: (msgString: string) => void;
  __receive?: (response: BridgeResponse) => void;
  __event?: (event: string, payload: unknown) => void;
}

interface BridgeWindow extends Window {
  __miniplaceBridge?: MiniPlaceBridge;
  webkit?: {
    messageHandlers?: {
      miniplaceBridge?: {
        postMessage: (msg: string) => void;
      };
    };
  };
}

type PendingResolver = {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

const pending = new Map<string, PendingResolver>();
let counter = 0;
const DEFAULT_TIMEOUT_MS = 8000;

function generateId(): string {
  counter++;
  return `req-${Date.now()}-${counter}`;
}

export function send<T = unknown>(
  action: string,
  payload: unknown = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T> {
  return new Promise<unknown>((resolve, reject) => {
    const id = generateId();
    const timer = window.setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Bridge timeout: ${action}`));
    }, timeoutMs);
    pending.set(id, { resolve, reject, timer });

    const request: BridgeRequest = { id, action, payload };
    const bridgeWindow = window as BridgeWindow;
    const bridge = bridgeWindow.__miniplaceBridge;
    const msgString = JSON.stringify(request);

    if (typeof bridge?.__send === "function") {
      bridge.__send(msgString);
    } else if (bridgeWindow.webkit?.messageHandlers?.miniplaceBridge) {
      bridgeWindow.webkit.messageHandlers.miniplaceBridge.postMessage(msgString);
    } else {
      window.clearTimeout(timer);
      pending.delete(id);
      reject(new Error("Bridge not available"));
    }
  }) as Promise<T>;
}

export function __receive(response: BridgeResponse): void {
  const resolver = pending.get(response.id);
  if (!resolver) return;
  pending.delete(response.id);
  window.clearTimeout(resolver.timer);

  if (response.ok) {
    resolver.resolve(response.result);
  } else {
    const code = response.error?.code ?? "UNKNOWN";
    const message = response.error?.message ?? "Unknown bridge error";
    resolver.reject(new Error(`${code}: ${message}`));
  }
}

if (typeof window !== "undefined") {
  const bridgeWindow = window as BridgeWindow;
  bridgeWindow.__miniplaceBridge = {
    ...bridgeWindow.__miniplaceBridge,
    __receive,
  };
}
