import {
  ActionMenu,
  ActivityFeed,
  ConfirmDialog,
  CopyButton,
  FormField,
  DataTable,
  DataTableColumnPicker,
  FilterBar,
  DescriptionList,
  Drawer,
  EmptyState,
  PageHeader,
  Person,
  SavedViews,
  StatusBadge,
  sameFilters,
  Panel,
  downloadCsv,
  toCsv,
  type ActivityFeedItem,
  type DataTableColumn,
  type DataTableSort,
  type FilterDefinition,
  type FilterValues,
  type NumberRange,
} from "@99mini/admin-ui";
import type { DateRange } from "@99mini/interactions";
import { useEffect, useMemo, useState } from "react";
import { formatListState, hashQuery, parseListState } from "../url-state";
import * as css from "../app.css";
import {
  DEMO_NOW,
  REGIONS,
  STATUSES,
  STATUS_TONE,
  day,
  money,
  type Order,
  type OrderStatus,
} from "../data";

const COLUMNS: DataTableColumn<Order>[] = [
  {
    id: "id",
    header: "Order",
    // 메모가 있는 주문 — 보이는 표시는 밑줄 밖 작은 상자, 스크린 리더는 행 버튼 이름으로 듣는다
    cell: (o) =>
      o.note ? (
        <>
          {o.id}
          <span className={css.hidden}> with a note</span>
          <span aria-hidden="true" className={css.noteMark}>
            Note
          </span>
        </>
      ) : (
        o.id
      ),
    sortValue: (o) => o.id,
    hideable: false,
    pin: "start",
  },
  {
    id: "customer",
    header: "Customer",
    cell: (o) => <Person name={o.customer} size={28} />,
    sortValue: (o) => o.customer,
    // Person 은 좁으면 이름을 줄이도록 줄어든다 — 표가 넘칠 때(폰) 아바타만 남지 않게 최소 너비를 준다.
    // 열 너비를 조절하면 인라인 width·min-width 가 이 값을 덮는다
    headerClassName: css.customerColumn,
    cellClassName: css.customerColumn,
  },
  { id: "region", header: "Region", cell: (o) => o.region, sortValue: (o) => o.region },
  {
    id: "status",
    header: "Status",
    cell: (o) => <StatusBadge tone={STATUS_TONE[o.status]}>{o.status}</StatusBadge>,
    sortValue: (o) => o.status,
  },
  {
    id: "items",
    header: "Items",
    cell: (o) => o.items,
    sortValue: (o) => o.items,
    align: "end",
    summary: (rows) => rows.reduce((sum, o) => sum + o.items, 0),
  },
  {
    id: "total",
    header: "Total",
    cell: (o) => money.format(o.total),
    sortValue: (o) => o.total,
    align: "end",
    // 거른 행 전부의 합 — 지금 쪽만이 아니라
    summary: (rows) => money.format(rows.reduce((sum, o) => sum + o.total, 0)),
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
    type: "numberRange",
    id: "total",
    label: "Total",
    min: 0,
    step: 5,
    formatValue: (v) => money.format(v),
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
  const total = (values.total ?? {}) as NumberRange;
  return rows.filter(
    (o) =>
      (!q || `${o.id} ${o.customer}`.toLowerCase().includes(q)) &&
      (!status.length || status.includes(o.status)) &&
      (!region || o.region === region) &&
      (!placed.start || o.placed >= placed.start) &&
      (!placed.end || o.placed <= placed.end) &&
      (total.min === undefined || o.total >= total.min) &&
      (total.max === undefined || o.total <= total.max),
  );
}

interface BulkActionsProps {
  ids: string[];
  onDone: () => void;
  onStatusChange: (ids: string[], status: OrderStatus) => void;
  onRefund: (ids: string[], done: () => void) => void;
}

function BulkActions({ ids, onDone, onStatusChange, onRefund }: BulkActionsProps) {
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
        // 환불은 되돌릴 수 없어 한 번 묻는다 — 확인하면 선택을 비운다
        onClick={() => onRefund(ids, onDone)}
      >
        Refund
      </button>
    </div>
  );
}

interface OrderActions {
  open: (order: Order) => void;
  setStatus: (ids: string[], status: OrderStatus) => void;
  refund: (ids: string[]) => void;
}

/** 행마다 붙는 작업 메뉴 — 끝에 고정, 숨길 수 없다 */
function actionsColumn({ open, setStatus, refund }: OrderActions): DataTableColumn<Order> {
  return {
    id: "actions",
    header: "Actions",
    pin: "end",
    hideable: false,
    cell: (o) => (
      <ActionMenu
        label={`Actions for ${o.id}`}
        items={[
          { id: "view", label: "View details", onSelect: () => open(o), group: "view" },
          {
            id: "paid",
            label: "Mark as paid",
            group: "status",
            disabled: o.status === "Paid",
            onSelect: () => setStatus([o.id], "Paid"),
          },
          {
            id: "refund",
            label: "Refund",
            tone: "danger",
            // 되돌릴 수 없는 작업은 구분선 아래로
            group: "danger",
            disabled: o.status === "Refunded",
            onSelect: () => refund([o.id]),
          },
        ]}
      />
    ),
  };
}

// 처음에는 대기 중인 주문만 — 할 일이 있는 목록으로 연다
const START: FilterValues = { status: ["Pending"] };

interface OrderView {
  id: string;
  label: string;
  values: FilterValues;
}

// 자주 보는 조건 — 개수는 화면에서 주문을 걸러 센다
const VIEWS: OrderView[] = [
  { id: "pending", label: "Needs action", values: START },
  { id: "refunded", label: "Refunded", values: { status: ["Refunded"] } },
  { id: "all", label: "All orders", values: {} },
];

interface OrdersViewProps {
  orders: readonly Order[];
  /** 활동 기록 — 펼친 행에 그 주문의 일만 보인다 */
  activity: readonly ActivityFeedItem[];
  onStatusChange: (ids: string[], status: OrderStatus) => void;
  /** 빈 문자열이면 메모를 지운다 */
  onNoteChange: (id: string, note: string) => void;
}

export function OrdersView({ orders, activity, onStatusChange, onNoteChange }: OrdersViewProps) {
  // 처음 상태는 주소에서 — 새로고침·공유한 링크가 같은 화면을 연다
  const [initial] = useState(() => parseListState(hashQuery(window.location.hash), FILTERS, START));
  const [values, setValues] = useState<FilterValues>(initial.values);
  // 정렬할 수 없는 열 이름이 적힌 주소는 정렬 없이
  const [sort, setSort] = useState<DataTableSort | null>(
    COLUMNS.some((c) => c.id === initial.sort?.column && c.sortValue) ? initial.sort : null,
  );
  const [views, setViews] = useState<OrderView[]>(VIEWS);
  const currentView = views.find((v) => sameFilters(v.values, values))?.id ?? null;
  const applyFilters = (next: FilterValues) => {
    setValues(next);
    setPage(1);
  };
  const [hidden, setHidden] = useState<readonly string[]>(["items"]);
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [compact, setCompact] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const [page, setPage] = useState(initial.page);
  // 연 주문의 id — 상태를 바꾸면 Drawer 안의 내용도 바로 바뀌게 행은 orders 에서 다시 찾는다
  const linked = orders.some((o) => o.id === initial.open) ? initial.open : null;
  const [openId, setOpenId] = useState<string | null>(linked);
  const [shownId, setShownId] = useState<string | null>(linked);
  // 고치는 중인 메모 — 저장한 값과 다르면 닫기 전에 묻는다
  const [draft, setDraft] = useState(() => orders.find((o) => o.id === linked)?.note ?? "");
  const [discarding, setDiscarding] = useState(false);

  // 바뀔 때마다 주소에 — 기록을 쌓지 않게 replaceState (뒤로 가기는 이전 화면으로)
  useEffect(() => {
    const query = formatListState(
      { values, sort, page, open: openId },
      FILTERS,
      sameFilters(values, START),
    );
    const next = `#orders${query ? `?${query}` : ""}`;
    if (window.location.hash !== next) window.history.replaceState(window.history.state, "", next);
  }, [values, sort, page, openId]);
  const shown = orders.find((o) => o.id === shownId);
  const unsaved = openId !== null && shown !== undefined && draft.trim() !== (shown.note ?? "");
  // 같은 배열을 넘겨야 DataTable 이 선택·펼치기 때마다 다시 정렬하지 않는다
  const rows = useMemo(() => narrow(orders, values), [orders, values]);

  const setStatus = (ids: string[], status: OrderStatus) => {
    onStatusChange(ids, status);
  };

  // 환불 확인을 기다리는 주문들 — 확인하면 done(일괄 선택 비우기)도 부른다
  const [refunding, setRefunding] = useState<{ ids: string[]; done?: () => void } | null>(null);
  const [lastRefund, setLastRefund] = useState<string[]>([]);
  const askRefund = (ids: string[], done?: () => void) => {
    setRefunding({ ids, done });
    setLastRefund(ids);
  };
  const refundTotal = orders
    .filter((o) => lastRefund.includes(o.id))
    .reduce((sum, o) => sum + o.total, 0);

  const openOrder = (order: Order) => {
    setOpenId(order.id);
    setShownId(order.id);
    setDraft(order.note ?? "");
  };

  const columns = [...COLUMNS, actionsColumn({ open: openOrder, setStatus, refund: askRefund })];

  return (
    <>
      <PageHeader
        title="Orders"
        titleClassName={css.title}
        description="Every order placed from December 1 to 28. Filter, sort, and update several at once."
      />
      <SavedViews
        label="Order views"
        views={views.map((v) => ({
          id: v.id,
          label: v.label,
          count: narrow(orders, v.values).length,
        }))}
        activeView={currentView}
        onViewSelect={(id) => applyFilters(views.find((v) => v.id === id)?.values ?? {})}
        // 이름은 순서대로 붙인다 — 데모라 이름을 묻지 않는다
        onSave={() =>
          setViews((all) => [
            ...all,
            {
              id: `saved-${all.length}`,
              label: `Saved view ${all.length - VIEWS.length + 1}`,
              values,
            },
          ])
        }
      />
      <FilterBar
        label="Order filters"
        filters={FILTERS}
        values={values}
        onValuesChange={applyFilters}
      />
      <Panel
        className={css.surface}
        title="Results"
        actions={
          <div className={css.bulk}>
            <label className={css.check}>
              <input
                type="checkbox"
                checked={compact}
                onChange={(event) => setCompact(event.target.checked)}
              />
              Compact rows
            </label>
            <button
              type="button"
              className={css.button}
              disabled={rows.length === 0}
              // 거른 행 전부(페이지와 상관없이), 보이는 열만
              onClick={() => downloadCsv("orders", toCsv(rows, COLUMNS, { hiddenColumns: hidden }))}
            >
              Export CSV
            </button>
            <DataTableColumnPicker
              columns={COLUMNS}
              hiddenColumns={hidden}
              onHiddenColumnsChange={setHidden}
              columnOrder={columnOrder}
              onColumnOrderChange={setColumnOrder}
              // 숨김·순서·너비를 처음대로
              onReset={() => {
                setHidden(["items"]);
                setColumnOrder([]);
                setColumnWidths({});
              }}
            />
          </div>
        }
      >
        <div className={css.toolbar}>
          <output className={css.count}>
            {rows.length} of {orders.length} orders
          </output>
        </div>
        <DataTable
          label="Orders"
          rows={rows}
          columns={columns}
          getRowId={(o) => o.id}
          hiddenColumns={hidden}
          columnOrder={columnOrder}
          density={compact ? "compact" : "comfortable"}
          resizableColumns
          columnWidths={columnWidths}
          onColumnWidthsChange={setColumnWidths}
          selectable
          rowLabel={(o) => o.id}
          // 펼치면 그 주문의 활동 기록 — 주문 번호가 들어간 기록만
          renderExpanded={(o) => (
            <ActivityFeed
              items={activity.filter(
                (item) => typeof item.action === "string" && item.action.includes(o.id),
              )}
              now={DEMO_NOW}
              locale="en-US"
              timeZone="UTC"
              headingLevel={4}
              labels={{ empty: "No activity for this order yet." }}
            />
          )}
          onRowOpen={openOrder}
          currentRow={openId ?? undefined}
          selection={selection}
          onSelectionChange={setSelection}
          sort={sort}
          onSortChange={setSort}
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
            <BulkActions ids={ids} onDone={clear} onStatusChange={setStatus} onRefund={askRefund} />
          )}
        />
      </Panel>
      <Drawer
        className={css.drawer}
        open={openId !== null}
        onOpenChange={(next) => {
          if (next) return;
          if (unsaved) setDiscarding(true);
          else setOpenId(null);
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
                onClick={() => askRefund([shown.id])}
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
              {
                term: "Order",
                details: (
                  <span className={css.copyRow}>
                    {shown.id}
                    <CopyButton value={shown.id} label="Copy order ID">
                      Copy
                    </CopyButton>
                  </span>
                ),
              },
              {
                term: "Customer",
                details: <Person name={shown.customer} description={`${shown.region} region`} />,
              },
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
        {shown && (
          <form
            className={css.noteForm}
            onSubmit={(event) => {
              event.preventDefault();
              const note = draft.trim();
              setDraft(note);
              onNoteChange(shown.id, note);
            }}
          >
            <FormField label="Internal note" hint="Only your team sees this.">
              {(control) => (
                <textarea
                  {...control}
                  className={css.textarea}
                  rows={3}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                />
              )}
            </FormField>
            <button type="submit" className={css.button} disabled={!unsaved}>
              Save note
            </button>
          </form>
        )}
      </Drawer>
      {/* Drawer 위에서도 열린다 — 나중에 연 모달이 맨 위 층 */}
      <ConfirmDialog
        className={css.confirm}
        open={refunding !== null}
        onOpenChange={(next) => {
          if (!next) setRefunding(null);
        }}
        title={
          lastRefund.length === 1
            ? `Refund ${lastRefund[0]}?`
            : `Refund ${lastRefund.length} orders?`
        }
        tone="danger"
        labels={{ confirm: `Refund ${money.format(refundTotal)}` }}
        onConfirm={() => {
          if (!refunding) return;
          setStatus(refunding.ids, "Refunded");
          refunding.done?.();
        }}
      >
        <p>
          {lastRefund.length === 1 ? "The customer gets" : "Customers get"}{" "}
          {money.format(refundTotal)} back. This cannot be undone.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        className={css.confirm}
        open={discarding}
        onOpenChange={setDiscarding}
        title="Discard your note?"
        tone="danger"
        labels={{ confirm: "Discard", cancel: "Keep editing" }}
        onConfirm={() => {
          setDraft(shown?.note ?? "");
          setOpenId(null);
        }}
      >
        <p>The note for {shown?.id} has changes that are not saved.</p>
      </ConfirmDialog>
    </>
  );
}
