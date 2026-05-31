import { send } from "@/bridge/core/transport";

export function write(
  level: "debug" | "info" | "warning" | "error",
  message: string,
  fields: Record<string, unknown> = {}
): Promise<{ ok: boolean }> {
  return send<{ ok: boolean }>("log.write", { level, message, fields });
}
