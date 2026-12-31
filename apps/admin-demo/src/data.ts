// 예시 데이터 — 규칙으로 만든 값이라 매번 같다 (화면 회귀·E2E 가 같은 장면을 본다).
// 화면의 숫자(카드·차트·배지)는 모두 이 행들에서 계산한다 — 지어낸 수치를 따로 두지 않는다.
import type { ActivityFeedItem, CalendarEvent } from "@99mini/admin-ui";
import type { FlowEdge, FlowNode } from "@99mini/admin-ui/flow";

export type OrderStatus = "Paid" | "Pending" | "Refunded";
export type Region = "North" | "South" | "East" | "West";

export interface Order {
  id: string;
  customer: string;
  region: Region;
  status: OrderStatus;
  /** USD */
  total: number;
  items: number;
  /** YYYY-MM-DD */
  placed: string;
  /** 팀 내부 메모 — 데모에서 고칠 수 있다 */
  note?: string;
}

export const MONTH = "2026-12";

/** 상태 → StatusBadge 의 tone */
export const STATUS_TONE = { Paid: "success", Pending: "warning", Refunded: "neutral" } as const;
export const DAYS = 28;
export const REGIONS: Region[] = ["North", "South", "East", "West"];
export const STATUSES: OrderStatus[] = ["Paid", "Pending", "Refunded"];

const CUSTOMERS = [
  "Ada Park",
  "Grace Kim",
  "Linus Oh",
  "Margaret Lee",
  "Alan Choi",
  "Edsger Han",
  "Barbara Jung",
  "Ken Yoon",
  "Frances Shin",
  "Dennis Lim",
];

export const day = (n: number) => `${MONTH}-${String(n).padStart(2, "0")}`;

// 하루 3~7건, 상태는 대부분 결제됨 — 결정적인 의사 난수(곱셈 해시)로 흩는다
const hash = (n: number) => (Math.imul(n + 1, 2654435761) >>> 0) / 2 ** 32;

export const ORDERS: Order[] = Array.from({ length: DAYS }, (_, d) => d + 1)
  .flatMap((date) => {
    const count = 3 + Math.floor(hash(date * 31) * 5);
    return Array.from({ length: count }, (_, k) => {
      const n = date * 10 + k;
      const roll = hash(n * 7);
      return {
        id: "",
        customer: CUSTOMERS[Math.floor(hash(n * 13) * CUSTOMERS.length)] ?? "",
        region: REGIONS[Math.floor(hash(n * 17) * REGIONS.length)] ?? "North",
        status: roll < 0.08 ? "Refunded" : roll < 0.24 ? "Pending" : "Paid",
        total: 20 + Math.round(hash(n * 19) * 46) * 5,
        items: 1 + Math.floor(hash(n * 23) * 4),
        placed: day(date),
      } satisfies Order;
    });
  })
  .map((order, i) => Object.assign(order, { id: `ORD-${2001 + i}` }));

export const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });

/** 주 n (1~4) 의 주문: 12월 1~7일이 1주 */
export const week = (rows: readonly Order[], n: number) =>
  rows.filter((o) => {
    const date = Number(o.placed.slice(8));
    return date > (n - 1) * 7 && date <= n * 7;
  });

export const revenue = (rows: readonly Order[]) =>
  rows.filter((o) => o.status === "Paid").reduce((sum, o) => sum + o.total, 0);

export const count = (rows: readonly Order[], status: OrderStatus) =>
  rows.filter((o) => o.status === status).length;

/** 지난주와 비교한 변화 (MetricCard 의 delta) */
export function change(now: number, before: number) {
  const ratio = before === 0 ? 0 : (now - before) / before;
  return {
    value: percent.format(Math.abs(ratio)),
    trend: ratio > 0.005 ? ("up" as const) : ratio < -0.005 ? ("down" as const) : ("flat" as const),
  };
}

/** 날짜별 집계 (선 차트) */
export function perDay(rows: readonly Order[]) {
  return Array.from({ length: DAYS }, (_, d) => {
    const date = day(d + 1);
    const today = rows.filter((o) => o.placed === date);
    return {
      date,
      label: `Dec ${d + 1}`,
      orders: today.length,
      refunds: count(today, "Refunded"),
    };
  });
}

/** 마지막 n 일(12월 28일까지) 하루하루의 값 (지표 카드의 추세선) */
export function lastDays(
  rows: readonly Order[],
  n: number,
  value: (today: Order[]) => number | null,
) {
  return Array.from({ length: n }, (_, i) => {
    const date = day(DAYS - n + 1 + i);
    return value(rows.filter((o) => o.placed === date));
  });
}

/** 지역별 매출 (막대 차트): 결제됨·대기 */
export function perRegion(rows: readonly Order[]) {
  return REGIONS.map((region) => {
    const here = rows.filter((o) => o.region === region);
    return {
      region,
      paid: revenue(here),
      pending: here.filter((o) => o.status === "Pending").reduce((sum, o) => sum + o.total, 0),
    };
  });
}

export function toCsv(rows: readonly Order[]) {
  const head = "id,customer,region,status,total,items,placed";
  return [
    head,
    ...rows.map((o) =>
      [o.id, o.customer, o.region, o.status, o.total, o.items, o.placed].join(","),
    ),
  ].join("\n");
}

// 팀 일정 — 날짜가 고정이라 매번 같다
export const EVENTS: CalendarEvent[] = [
  { id: "payout-1", title: "Payout", date: day(4), time: "10:00", tone: "money" },
  { id: "payout-2", title: "Payout", date: day(11), time: "10:00", tone: "money" },
  { id: "payout-3", title: "Payout", date: day(18), time: "10:00", tone: "money" },
  { id: "payout-4", title: "Payout", date: day(25), time: "10:00", tone: "money" },
  { id: "count", title: "Inventory count", date: day(15), end: day(16) },
  { id: "promo", title: "Winter promotion", date: day(8), end: day(14), tone: "launch" },
  { id: "closure", title: "Warehouse closed", date: day(24), end: day(26), tone: "closed" },
  { id: "review", title: "Supplier review", date: day(17), time: "14:00" },
  { id: "standup", title: "Team standup", date: day(17), time: "09:30" },
  { id: "close", title: "Month-end close", date: day(31), time: "17:00" },
];

// 구매 승인 흐름 — 큰 주문은 재무 검토를 거친다
export const APPROVAL_NODES: FlowNode[] = [
  { id: "submit", label: "Request submitted", description: "Ken Yoon, Dec 21", status: "done" },
  { id: "manager", label: "Manager review", description: "Grace Kim", status: "done" },
  { id: "finance", label: "Finance review", description: "Over $10,000", status: "active" },
  { id: "legal", label: "Legal review", description: "New supplier", status: "pending" },
  { id: "order", label: "Purchase order", status: "pending" },
];

export const APPROVAL_EDGES: FlowEdge[] = [
  { from: "submit", to: "manager" },
  { from: "manager", to: "finance" },
  { from: "manager", to: "legal" },
  { from: "finance", to: "order" },
  { from: "legal", to: "order" },
  { from: "finance", to: "submit", label: "changes" },
];

/** 단계마다 패널에 보여 줄 설명 */
export const APPROVAL_DETAILS: Record<string, string> = {
  submit: "Ken asked for 40 shelving units for the East warehouse, $12,400 in total.",
  manager: "Grace approved the request and sent it on. Requests over $10,000 also go to finance.",
  finance:
    "Finance is checking the budget for this quarter. They can approve it or send it back for changes.",
  legal: "The supplier is new, so legal reviews the contract before any order goes out.",
  order: "Once finance and legal both approve, the purchase order goes to the supplier.",
};

/** 데모의 "지금" — 예시 데이터의 마지막 날 저녁 (활동 기록의 오늘 · 어제가 매번 같게) */
export const DEMO_NOW = "2026-12-28T18:00:00Z";

/** 예시 주문에서 만든 활동 기록 — 새 것 먼저. 주문 시각은 날짜만 있어 규칙으로 시 · 분을 정한다 */
export function initialActivity(rows: readonly Order[], limit = 24): ActivityFeedItem[] {
  return rows
    .map((o, i) => {
      const hour = 8 + Math.floor(hash(i * 29) * 10);
      const minute = Math.floor(hash(i * 31) * 60);
      const time = `${o.placed}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00Z`;
      return o.status === "Refunded"
        ? {
            id: `a-${o.id}`,
            time,
            actor: o.customer,
            action: `asked for a refund on ${o.id}`,
            tone: "danger" as const,
          }
        : {
            id: `a-${o.id}`,
            time,
            actor: o.customer,
            action: `placed ${o.id}`,
            details: money.format(o.total),
          };
    })
    .toSorted((a, b) => b.time.localeCompare(a.time))
    .slice(0, limit);
}
