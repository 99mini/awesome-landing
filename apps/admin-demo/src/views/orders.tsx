import {
  ActionMenu,
  DataTable,
  DataTableColumnPicker,
  FilterBar,
  DescriptionList,
  Drawer,
  EmptyState,
  PageHeader,
  StatusBadge,
  Panel,
  downloadCsv,
  toCsv,
  type DataTableColumn,
  type FilterDefinition,
  type FilterValues,
} from "@99mini/admin-ui";
import type { DateRange } from "@99mini/interactions";
import { useState } from "react";
import * as css from "../app.css";
import { REGIONS, STATUSES, STATUS_TONE, day, money, type Order, type OrderStatus } from "../data";

const COLUMNS: DataTableColumn<Order>[] = [
  {
    id: "id",
    header: "Order",
    cell: (o) => o.id,
    sortValue: (o) => o.id,
    hideable: false,
    pin: "start",
  },
  { id: "customer", header: "Customer", cell: (o) => o.customer, sortValue: (o) => o.customer },
  { id: "region", header: "Region", cell: (o) => o.region, sortValue: (o) => o.region },
  {
    id: "status",
    header: "Status",
    cell: (o) => <StatusBadge tone={STATUS_TONE[o.status]}>{o.status}</StatusBadge>,
    sortValue: (o) => o.status,
  },
  { id: "items", header: "Items", cell: (o) => o.items, sortValue: (o) => o.items, align: "end" },
  {
    id: "total",
    header: "Total",
    cell: (o) => money.format(o.total),
    sortValue: (o) => o.total,
    align: "end",
  },
  { id: "placed", header: "Placed", cell: (o) => o.placed, sortValue: (o) => o.placed },
];

const FILTERS: FilterDefinition[] = [
  { type: "search", id: "q", label: "Search orders", placeholder: "Order or customer" },
  {
    type: "select",
    id: "status",
    label: "Status",
    multiple: true,
    options: STATUSES.map((s) => ({ value: s, label: s })),
  },
  {
    type: "select",
    id: "region",
    label: "Region",
    options: REGIONS.map((r) => ({ value: r, label: r })),
  },
  {
    type: "dateRange",
    id: "placed",
    label: "Placed",
    min: day(1),
    max: day(28),
    presets: [
      { id: "this-week", label: "This week", range: { start: day(22), end: day(28) } },
      { id: "last-week", label: "Last week", range: { start: day(15), end: day(21) } },
      { id: "month", label: "December", range: { start: day(1), end: day(28) } },
    ],
  },
];

// FilterBar 는 값만 들고, 거르는 것은 앱의 몫
function narrow(rows: readonly Order[], values: FilterValues) {
  const q = typeof values.q === "string" ? values.q.trim().toLowerCase() : "";
  const status = Array.isArray(values.status) ? values.status : [];
  const region = typeof values.region === "string" ? values.region : "";
  const placed = (values.placed ?? {}) as DateRange;
  return rows.filter(
    (o) =>
      (!q || `${o.id} ${o.customer}`.toLowerCase().includes(q)) &&
      (!status.length || status.includes(o.status)) &&
      (!region || o.region === region) &&
      (!placed.start || o.placed >= placed.start) &&
      (!placed.end || o.placed <= placed.end),
  );
}

interface BulkActionsProps {
  ids: string[];
  onDone: () => void;
  onStatusChange: (ids: string[], status: OrderStatus) => void;
}

function BulkActions({ ids, onDone, onStatusChange }: BulkActionsProps) {
  return (
    <div className={css.bulk}>
      <button
        type="button"
        className={css.primary}
        onClick={() => {
          onStatusChange(ids, "Paid");
          onDone();
        }}
      >
        Mark as paid
      </button>
      <button
        type="button"
        className={css.button}
        onClick={() => {
          onStatusChange(ids, "Refunded");
          onDone();
        }}
      >
        Refund
      </button>
    </div>
  );
}

interface OrderActions {
  open: (order: Order) => void;
  setStatus: (ids: string[], status: OrderStatus) => void;
}

/** 행마다 붙는 작업 메뉴 — 끝에 고정, 숨길 수 없다 */
function actionsColumn({ open, setStatus }: OrderActions): DataTableColumn<Order> {
  return {
    id: "actions",
    header: "Actions",
    pin: "end",
    hideable: false,
    cell: (o) => (
      <ActionMenu
        label={`Actions for ${o.id}`}
        items={[
          { id: "view", label: "View details", onSelect: () => open(o) },
          {
            id: "paid",
            label: "Mark as paid",
            disabled: o.status === "Paid",
            onSelect: () => setStatus([o.id], "Paid"),
          },
          {
            id: "refund",
            label: "Refund",
            tone: "danger",
            disabled: o.status === "Refunded",
            onSelect: () => setStatus([o.id], "Refunded"),
          },
        ]}
      />
    ),
  };
}

// 처음에는 대기 중인 주문만 — 할 일이 있는 목록으로 연다
const START: FilterValues = { status: ["Pending"] };

interface OrdersViewProps {
  orders: readonly Order[];
  onStatusChange: (ids: string[], status: OrderStatus) => void;
}

export function OrdersView({ orders, onStatusChange }: OrdersViewProps) {
  const [values, setValues] = useState<FilterValues>(START);
  const [hidden, setHidden] = useState<readonly string[]>(["items"]);
  const [selection, setSelection] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  // 연 주문의 id — 상태를 바꾸면 Drawer 안의 내용도 바로 바뀌게 행은 orders 에서 다시 찾는다
  const [openId, setOpenId] = useState<string | null>(null);
  const [shownId, setShownId] = useState<string | null>(null);
  const shown = orders.find((o) => o.id === shownId);
  const rows = narrow(orders, values);

  const setStatus = (ids: string[], status: OrderStatus) => {
    onStatusChange(ids, status);
    setNotice(
      `${ids.length} ${ids.length === 1 ? "order" : "orders"} marked as ${status.toLowerCase()}.`,
    );
  };

  const openOrder = (order: Order) => {
    setOpenId(order.id);
    setShownId(order.id);
  };

  const columns = [...COLUMNS, actionsColumn({ open: openOrder, setStatus })];

  return (
    <>
      <PageHeader
        title="Orders"
        titleClassName={css.title}
        description="Every order placed from December 1 to 28. Filter, sort, and update several at once."
      />
      <FilterBar
        label="Order filters"
        filters={FILTERS}
        values={values}
        onValuesChange={(next) => {
          setValues(next);
          setPage(1);
        }}
      />
      <Panel
        className={css.surface}
        title="Results"
        actions={
          <div className={css.bulk}>
            <button
              type="button"
              className={css.button}
              disabled={rows.length === 0}
              // 거른 행 전부(페이지와 상관없이), 보이는 열만
              onClick={() => downloadCsv("orders", toCsv(rows, COLUMNS, { hiddenColumns: hidden }))}
            >
              Export CSV
            </button>
            <DataTableColumnPicker columns={COLUMNS} hidden={hidden} onHiddenChange={setHidden} />
          </div>
        }
      >
        <div className={css.toolbar}>
          <output className={css.count}>
            {rows.length} of {orders.length} orders
          </output>
          <output className={css.count}>{notice}</output>
        </div>
        <DataTable
          label="Orders"
          rows={rows}
          columns={columns}
          getRowId={(o) => o.id}
          hiddenColumns={hidden}
          selectable
          onRowOpen={openOrder}
          currentRow={openId ?? undefined}
          selection={selection}
          onSelectionChange={setSelection}
          page={page}
          onPageChange={setPage}
          defaultPageSize={12}
          pageSizeOptions={[12, 24, 48]}
          empty={
            <EmptyState
              headingLevel={4}
              title="No orders match these filters"
              description="Try a wider date range or another status, or clear the filters to see all orders."
              actions={
                <button
                  type="button"
                  className={css.button}
                  onClick={() => {
                    setValues({});
                    setPage(1);
                  }}
                >
                  Clear filters
                </button>
              }
            />
          }
          // oxlint-disable-next-line react/no-unstable-nested-components -- 컴포넌트가 아니라 DataTable 이 함수로 부르는 render prop
          bulkActions={(ids, clear) => (
            <BulkActions ids={ids} onDone={clear} onStatusChange={setStatus} />
          )}
        />
      </Panel>
      <Drawer
        className={css.drawer}
        open={openId !== null}
        onOpenChange={(next) => {
          if (!next) setOpenId(null);
        }}
        title={shown?.id}
        description={shown ? `Placed on ${shown.placed}` : undefined}
        footer={
          shown && (
            <>
              <button
                type="button"
                className={css.button}
                disabled={shown.status === "Refunded"}
                onClick={() => setStatus([shown.id], "Refunded")}
              >
                Refund
              </button>
              <button
                type="button"
                className={css.primary}
                disabled={shown.status === "Paid"}
                onClick={() => setStatus([shown.id], "Paid")}
              >
                Mark as paid
              </button>
            </>
          )
        }
      >
        {shown && (
          <DescriptionList
            columns={2}
            items={[
              { term: "Customer", details: shown.customer },
              {
                term: "Status",
                details: <StatusBadge tone={STATUS_TONE[shown.status]}>{shown.status}</StatusBadge>,
              },
              { term: "Region", details: shown.region },
              { term: "Items", details: shown.items },
              { term: "Total", details: money.format(shown.total) },
              { term: "Placed", details: shown.placed },
            ]}
          />
        )}
      </Drawer>
    </>
  );
}
