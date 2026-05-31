import { send } from "@/bridge/core/transport";

export interface DeviceInfo {
  platform: string;
  osVersion: string;
  appVersion: string;
  deviceModel: string;
}

export function info(): Promise<DeviceInfo> {
  return send<DeviceInfo>("device.info");
}

export function haptic(style: "light" | "medium" | "heavy" = "light"): Promise<{ ok: boolean }> {
  return send<{ ok: boolean }>("device.haptic", { style });
}
