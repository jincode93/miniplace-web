import { useEffect, useRef, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { calculateReceipt } from "@/bridge/namespaces/sdk";
import type { Receipt } from "@/types/domain";

export function useReceiptCalculation() {
  const entries = useCartStore((s) => s.entries);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [useBridge, setUseBridge] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (entries.length === 0) {
      setReceipt(null);
      return;
    }

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!useBridge) {
        setReceipt(fallback());
        return;
      }

      const payload = {
        items: entries.map((e) => ({
          sku: String(e.item.id),
          name: e.item.name,
          unitPrice: e.item.price,
          qty: e.qty,
        })),
        discounts: [],
        taxRateBp: 1000,
        taxMode: "INCLUSIVE",
      };

      calculateReceipt(payload)
        .then((res) => setReceipt(res as Receipt))
        .catch(() => {
          setUseBridge(false);
          setReceipt(fallback());
        });
    }, 300);

    function fallback(): Receipt {
      const subtotal = entries.reduce((s, e) => s + e.item.price * e.qty, 0);
      const tax = Math.round(subtotal - subtotal / 1.1);
      return {
        subtotal,
        discountTotal: 0,
        taxable: subtotal - tax,
        tax,
        total: subtotal,
        taxMode: "INCLUSIVE",
      };
    }

    return () => clearTimeout(timerRef.current);
  }, [entries, useBridge]);

  return { receipt, useBridge };
}
