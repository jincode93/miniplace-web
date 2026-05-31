import { send } from "@/bridge/core/transport";

export function openTab(tabId: string): Promise<{ ok: boolean }> {
  return send<{ ok: boolean }>("navigation.openTab", { tabId });
}

export function openExternal(url: string): Promise<{ ok: boolean }> {
  return send<{ ok: boolean }>("navigation.openExternal", { url });
}

export function close(): Promise<{ ok: boolean }> {
  return send<{ ok: boolean }>("navigation.close");
}
