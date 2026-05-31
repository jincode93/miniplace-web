import { send } from "@/bridge/core/transport";
import type { Receipt, SalesSummary } from "@/types/domain";

export interface SDKVersion {
  version: string;
}

export interface ApplyDiscountResult {
  memberDiscount: number;
  couponDiscount: number;
  prepaidUsed: number;
  prepaidRemaining: number;
  finalPayable: number;
}

export function version(): Promise<SDKVersion> {
  return send<SDKVersion>("sdk.version");
}

export function calculateReceipt(payload: unknown): Promise<Receipt> {
  return send<Receipt>("sdk.calculateReceipt", payload);
}

export function applyDiscount(payload: unknown): Promise<ApplyDiscountResult> {
  return send<ApplyDiscountResult>("sdk.applyDiscount", payload);
}

export function aggregateSales(payload: unknown): Promise<SalesSummary> {
  return send<SalesSummary>("sdk.aggregateSales", payload);
}
