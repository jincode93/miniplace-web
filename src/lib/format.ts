const krwFormatter = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
});

export function formatKRW(amount: number): string {
  return krwFormatter.format(amount);
}
