import {
  ActivityFeed,
  DashboardGrid,
  DashboardGridItem,
  DataTable,
  Meter,
  MetricCard,
  PageHeader,
  StatusBadge,
  Panel,
  type ActivityFeedItem,
  type DataTableColumn,
} from "@99mini/admin-ui";
import { useState } from "react";
import { BarChart, BarList, DonutChart, LineChart, Sparkline } from "@99mini/admin-ui/charts";
import * as css from "../app.css";
import {
  DEMO_NOW,
  STATUSES,
  change,
  count,
  lastDays,
  money,
  perDay,
  perRegion,
  revenue,
  week,
  type Order,
  STATUS_TONE,
} from "../data";

const RECENT: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer },
  {
    id: "status",
    header: "Status",
    cell: (o) => <StatusBadge tone={STATUS_TONE[o.status]}>{o.status}</StatusBadge>,
  },
  { id: "total", header: "Total", cell: (o) => money.format(o.total), align: "end" },
];

// 결제 매출이 큰 고객 다섯 — 주문 행에서 합친다
function topCustomers(rows: readonly Order[]) {
  const totals = new Map<string, number>();
  for (const o of rows) {
    if (o.status === "Paid") totals.set(o.customer, (totals.get(o.customer) ?? 0) + o.total);
  }
  return [...totals]
    .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([customer, value]) => ({ id: customer, label: customer, value }));
}

const average = (rows: readonly Order[]) => {
  const paid = count(rows, "Paid");
  return paid ? revenue(rows) / paid : 0;
};

interface OverviewViewProps {
  orders: readonly Order[];
  activity: readonly ActivityFeedItem[];
  /** 설정의 이달 매출 목표 (달러) */
  goal: number;
  onOpenOrders: () => void;
  onOpenSettings: () => void;
}

export function OverviewView({
  orders,
  activity,
  goal,
  onOpenOrders,
  onOpenSettings,
}: OverviewViewProps) {
  const paid = revenue(orders);
  const share = Math.round((paid / goal) * 100);
  const [shownActivity, setShownActivity] = useState(6);
  // 이번 주 = 12월 넷째 주(22~28일), 지난주와 비교
  const [now, before] = [week(orders, 4), week(orders, 3)];
  const refundsNow = count(now, "Refunded");
  const refundsBefore = count(before, "Refunded");

  return (
    <>
      <PageHeader
        title="Overview"
        titleClassName={css.title}
        description="The week of December 22 to 28, compared with the week before."
      />
      <DashboardGrid>
        <MetricCard
          className={css.metric}
          label="Revenue"
          value={money.format(revenue(now))}
          delta={change(revenue(now), revenue(before))}
          comparison="vs last week"
        >
          <Sparkline
            label="Revenue, last 14 days"
            values={lastDays(orders, 14, revenue)}
            formatValue={(v) => money.format(v)}
          />
        </MetricCard>
        <MetricCard
          className={css.metric}
          label="Orders"
          value={now.length}
          delta={change(now.length, before.length)}
          comparison="vs last week"
        >
          <Sparkline
            label="Orders, last 14 days"
            values={lastDays(orders, 14, (today) => today.length)}
          />
        </MetricCard>
        <MetricCard
          className={css.metric}
          label="Average paid order"
          value={money.format(average(now))}
          delta={change(average(now), average(before))}
          comparison="vs last week"
        >
          <Sparkline
            label="Average paid order, last 14 days"
            values={lastDays(orders, 14, (today) => (count(today, "Paid") ? average(today) : null))}
            formatValue={(v) => money.format(v)}
          />
        </MetricCard>
        <MetricCard
          className={css.metric}
          label="Refunds"
          value={refundsNow}
          // 환불은 줄어야 좋은 수치
          delta={{
            ...change(refundsNow, refundsBefore),
            sentiment:
              refundsNow > refundsBefore
                ? "negative"
                : refundsNow < refundsBefore
                  ? "positive"
                  : "neutral",
          }}
          comparison="vs last week"
        >
          <Sparkline
            label="Refunds, last 14 days"
            values={lastDays(orders, 14, (today) => count(today, "Refunded"))}
          />
        </MetricCard>
        <DashboardGridItem span={4}>
          <div className={css.charts}>
            <Panel className={css.surface} title="Orders per day" description="December 1 to 28">
              <LineChart
                label="Orders and refunds per day"
                rows={perDay(orders)}
                x={(d) => d.label}
                xLabel="Day"
                series={[
                  { id: "orders", label: "Orders", value: (d) => d.orders },
                  { id: "refunds", label: "Refunds", value: (d) => d.refunds },
                ]}
                directLabels
              />
            </Panel>
            <Panel className={css.surface} title="Orders by status" description="December 1 to 28">
              <DonutChart
                label="Orders by status"
                items={STATUSES.map((status) => ({
                  id: status.toLowerCase(),
                  label: status,
                  value: count(orders, status),
                }))}
                center={
                  <span>
                    <strong>{orders.length}</strong>
                    <br />
                    orders
                  </span>
                }
              />
            </Panel>
          </div>
        </DashboardGridItem>
        <DashboardGridItem span={2}>
          <Panel
            className={css.surface}
            title="Revenue by region"
            description="Paid and still pending"
          >
            <BarChart
              label="Revenue by region"
              rows={perRegion(orders)}
              x={(r) => r.region}
              xLabel="Region"
              series={[
                { id: "paid", label: "Paid", value: (r) => r.paid },
                { id: "pending", label: "Pending", value: (r) => r.pending },
              ]}
              formatValue={(v) => money.format(v)}
            />
          </Panel>
        </DashboardGridItem>
        <DashboardGridItem span={2}>
          <Panel
            className={css.surface}
            title="Top customers"
            description="Paid revenue, December 1 to 28"
          >
            <BarList
              label="Top customers by paid revenue"
              items={topCustomers(orders)}
              formatValue={(v) => money.format(v)}
              empty="No paid orders yet."
            />
          </Panel>
        </DashboardGridItem>
        <DashboardGridItem span={2}>
          <Panel
            className={css.surface}
            title="Latest orders"
            description="The last six orders placed"
            actions={
              <a
                href="#orders"
                className={css.link}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenOrders();
                }}
              >
                All orders
              </a>
            }
          >
            <DataTable
              label="Orders, newest first"
              rows={orders.slice(-6).toReversed()}
              columns={RECENT}
              getRowId={(o) => o.id}
            />
          </Panel>
        </DashboardGridItem>
        <DashboardGridItem span={2}>
          <Panel
            className={css.surface}
            title="December goal"
            description="Paid revenue, December 1 to 28"
            actions={
              <a
                href="#settings"
                className={css.link}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenSettings();
                }}
              >
                Change goal
              </a>
            }
          >
            <Meter
              label="Paid revenue"
              value={paid}
              max={goal}
              formatValue={(v) => money.format(v)}
              tone={paid >= goal ? "success" : undefined}
              description={
                paid >= goal
                  ? `Goal reached: ${share}% of ${money.format(goal)}.`
                  : `${share}% of the goal, ${money.format(goal - paid)} to go.`
              }
            />
          </Panel>
        </DashboardGridItem>
        <DashboardGridItem span={2}>
          <Panel
            className={css.surface}
            title="Recent activity"
            description="Orders placed, refunds asked for and your changes"
          >
            <ActivityFeed
              items={activity.slice(0, shownActivity)}
              now={DEMO_NOW}
              locale="en-US"
              timeZone="UTC"
              hasMore={activity.length > shownActivity}
              onLoadMore={() => setShownActivity((n) => n + 6)}
            />
          </Panel>
        </DashboardGridItem>
      </DashboardGrid>
    </>
  );
}
