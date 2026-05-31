import { jsPDF } from "jspdf";
import type { Settlement } from "@/types/domain";
import { formatKRW } from "@/lib/format";

export function generateSettlementPDF(data: Settlement): string {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const margin = 20;
  let y = margin;

  doc.setFontSize(18);
  doc.text("MiniPlace Settlement Report", margin, y);
  y += 10;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString("ko-KR")}`, margin, y);
  y += 12;

  doc.setTextColor(0);
  doc.setFontSize(11);
  const kpis = [
    ["Total Net", formatKRW(data.totalNet)],
    ["Total Fee", formatKRW(data.totalFee)],
    ["Total Payout", formatKRW(data.totalPayout)],
  ];
  for (const [label, value] of kpis) {
    doc.text(`${label}: ${value}`, margin, y);
    y += 7;
  }
  y += 5;

  const headers = ["Method", "Count", "Gross", "Refund", "Fee", "Payout"];
  const colX = [margin, margin + 30, margin + 50, margin + 80, margin + 110, margin + 140];

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  headers.forEach((h, i) => doc.text(h, colX[i], y));
  y += 2;
  doc.line(margin, y, 190, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  for (const row of data.rows) {
    doc.text(row.method, colX[0], y);
    doc.text(`${row.count}`, colX[1], y);
    doc.text(formatKRW(row.grossWon), colX[2], y);
    doc.text(formatKRW(row.refundedWon), colX[3], y);
    doc.text(formatKRW(row.feeWon), colX[4], y);
    doc.text(formatKRW(row.payoutWon), colX[5], y);
    y += 6;
  }

  return doc.output("datauristring");
}
