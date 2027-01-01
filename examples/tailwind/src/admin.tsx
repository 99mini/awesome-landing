import {
  AdminNav,
  AdminShell,
  CommandMenu,
  DataTable,
  Drawer,
  MetricCard,
  PageHeader,
  Panel,
  navigationCommands,
  type AdminNavSection,
  type DataTableColumn,
} from "@99mini/admin-ui";
import { LineChart } from "@99mini/admin-ui/charts";
import { FlowView } from "@99mini/admin-ui/flow";
import { useState } from "react";

interface Order {
  id: string;
  customer: string;
  total: number;
}

// 예시 데이터 — 고정된 값
const ORDERS: Order[] = [
  { id: "ORD-1", customer: "Grace", total: 120 },
  { id: "ORD-2", customer: "Ada", total: 80 },
  { id: "ORD-3", customer: "Linus", total: 240 },
];

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id, sortValue: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer, sortValue: (o) => o.customer },
  {
    id: "total",
    header: "Total",
    cell: (o) => `$${o.total}`,
    sortValue: (o) => o.total,
    align: "end",
    headerClassName: "text-xs uppercase text-stone-500",
  },
];

const DAYS = [3, 5, 4, 7, 6].map((orders, i) => ({ day: `Day ${i + 1}`, orders }));

const SECTIONS: AdminNavSection[] = [
  {
    id: "main",
    items: [
      { id: "overview", label: "Overview", href: "#overview" },
      { id: "orders", label: "Orders", href: "#orders" },
    ],
  },
];

const button =
  "inline-flex h-9 items-center rounded-md border border-stone-300 px-3 text-sm font-medium hover:border-stone-900";

/** admin-ui 부품에 Tailwind 유틸리티만으로 모양을 준다 (className · headerClassName 등) */
export function AdminApp() {
  const [current, setCurrent] = useState("overview");
  const [exporting, setExporting] = useState(false);
  return (
    <AdminShell
      // 접힌 사이드바 너비는 CSS 변수로 바꾼다
      className="bg-stone-50 text-stone-900 [--admin-sidebar-collapsed-width:4.5rem]"
      collapsible
      headerClassName="bg-emerald-50"
      sidebarClassName="bg-white"
      brand={<strong>Admin UI with Tailwind v4</strong>}
      header={
        <CommandMenu
          commands={navigationCommands(SECTIONS)}
          trigger="Search"
          className="ml-auto [&>button]:rounded-md [&>button]:border [&>button]:px-3 [&>button]:py-1"
          panelClassName="w-[30rem]"
          onNavigate={(href) => setCurrent(href.slice(1))}
        />
      }
      sidebar={
        <AdminNav
          label="Main"
          sections={SECTIONS}
          current={current}
          linkClassName="rounded-md"
          onNavigate={(item, event) => {
            event.preventDefault();
            setCurrent(item.id);
          }}
        />
      }
    >
      <div className="grid max-w-4xl gap-6">
        <PageHeader
          title="Overview"
          titleClassName="text-3xl font-bold"
          description="Every look on this page comes from Tailwind classes."
          actions={
            <button type="button" className={button} onClick={() => setExporting(true)}>
              Export
            </button>
          }
        />
        <MetricCard
          label="Orders"
          value={ORDERS.length}
          className="rounded-none border-stone-900"
        />
        {/* 계열 색은 조상에서 CSS 변수로 바꾼다 */}
        <Panel title="Orders per day" className="rounded-2xl bg-white [--chart-1:#0f766e]">
          <LineChart
            label="Orders per day"
            rows={DAYS}
            x={(d) => d.day}
            xLabel="Day"
            series={[{ id: "orders", label: "Orders", value: (d) => d.orders }]}
          />
        </Panel>
        <Panel title="Orders" className="rounded-2xl bg-white">
          <DataTable
            label="Orders"
            rows={ORDERS}
            columns={COLUMNS}
            getRowId={(o) => o.id}
            resizableColumns
          />
        </Panel>
        <Panel title="Approval" className="rounded-2xl bg-white">
          <FlowView
            label="Approval steps"
            nodes={[
              { id: "a", label: "Submitted", status: "done" },
              { id: "b", label: "Approved", status: "pending" },
            ]}
            edges={[{ from: "a", to: "b" }]}
            nodeClassName="rounded-none"
          />
        </Panel>
      </div>
      <Drawer
        open={exporting}
        onOpenChange={setExporting}
        title="Export orders"
        className="bg-amber-50"
        bodyClassName="p-8"
      >
        <p>{ORDERS.length} orders will be exported as CSV.</p>
      </Drawer>
    </AdminShell>
  );
}
