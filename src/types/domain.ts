export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  tier: "BRONZE" | "SILVER" | "GOLD" | "VIP";
  point: number;
}

export interface CartEntry {
  item: MenuItem;
  qty: number;
}

export interface Receipt {
  subtotal: number;
  discountTotal: number;
  taxable: number;
  tax: number;
  total: number;
  taxMode: string;
}

export interface OrderItem {
  menuId: number;
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  tax: number;
  total: number;
  status: "NEW" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  paymentMethod: "CARD" | "EASY_PAY" | "QR" | "CASH";
  memberId: string | null;
  createdAt: string;
}

export interface SalesSummary {
  grossWon: number;
  refundedWon: number;
  netWon: number;
  orderCount: number;
  avgTicketWon: number;
  buckets: SalesBucket[];
}

export interface SalesBucket {
  key: string;
  grossWon: number;
  refundedWon: number;
  netWon: number;
  count: number;
}

export interface SettlementRow {
  method: string;
  count: number;
  grossWon: number;
  refundedWon: number;
  netWon: number;
  feeRateBp: number;
  feeWon: number;
  payoutWon: number;
}

export interface Settlement {
  rows: SettlementRow[];
  totalNet: number;
  totalFee: number;
  totalPayout: number;
}
