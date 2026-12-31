import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import { useOverflows } from "../lib/use-overflows";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./data-table.css";

export type SortDirection = "asc" | "desc";

export interface DataTableSort {
  /** `id` of the sorted column */
  column: string;
  /** `asc` from smallest (A, 1, oldest), `desc` from largest */
  direction: SortDirection;
}

export type SortValue = string | number | Date | null | undefined;

export interface DataTableColumn<Row> {
  /** Unique key of the column, used by `sort`, `hiddenColumns` and `columnWidths` */
  id: string;
  /** Header content; also the name of its sort button */
  header: ReactNode;
  /** Content of the column's cell for a row */
  cell: (row: Row) => ReactNode;
  /**
   * Makes the column sortable. Empty values (null, undefined) always go last. It is called once per
   * row, and only again when `rows` or the sort changes, so it must depend on the row alone
   */
  sortValue?: (row: Row) => SortValue;
  /** `end` for numbers and amounts */
  align?: "start" | "end";
  /** Header cell class */
  headerClassName?: string;
  /** Body cell class */
  cellClassName?: string;
  /** Name in the column picker; defaults to `header` when it is text, else `id` */
  title?: string;
  /**
   * Keeps the column in view while the table scrolls sideways. Pinned columns move to that edge.
   * They scroll with the rest while together they would take more than half of the visible width
   * (a phone, say), so the other columns never squeeze into a sliver
   */
  pin?: "start" | "end";
  /** `false` keeps it out of the column picker, always shown */
  hideable?: boolean;
  /**
   * Content of the column's cell in the summary row under the table, from every row (not just the
   * current page). With `rowCount` (server data) it gets the current page; return your server's total.
   */
  summary?: (rows: readonly Row[]) => ReactNode;
  /** Value written by `toCsv`; defaults to `sortValue`. Columns with neither are left out of the CSV */
  exportValue?: (row: Row) => SortValue | boolean;
  /** `false` keeps this column at its own width when the table has `resizableColumns` */
  resizable?: boolean;
  /** Narrowest width, in pixels, the column can be resized to (default 48) */
  minWidth?: number;
}

/**
 * Columns in the given order: ids in `order` first, in that order, then the rest as they were.
 * Unknown ids are skipped
 */
export function orderColumns<Column extends { id: string }>(
  columns: readonly Column[],
  order: readonly string[] | undefined,
): Column[] {
  if (!order || order.length === 0) return [...columns];
  const rank = new Map(order.map((id, index) => [id, index]));
  // 목록에 없는 열은 원래 순서 그대로 뒤에 (안정 정렬)
  return columns.toSorted((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
}

/** Name of a column outside its header (column picker) */
export function columnTitle(column: { id: string; header: ReactNode; title?: string }) {
  return column.title ?? (typeof column.header === "string" ? column.header : column.id);
}

export interface DataTableLabels {
  /** Name of the checkbox that selects every row on the page */
  selectAll: string;
  /** Hidden header of the expand-button column */
  details: string;
  /** Name of a row's expand button while collapsed, from its `rowLabel` */
  expandRow: (row: string) => string;
  /** Name of a row's expand button while expanded */
  collapseRow: (row: string) => string;
  /** Name of a row's checkbox, from its `rowLabel` */
  selectRow: (row: string) => string;
  /** Name of the pagination landmark */
  pagination: string;
  /** Button to the page before */
  previousPage: string;
  /** Button to the page after */
  nextPage: string;
  /** Current page out of all pages */
  pageStatus: (page: number, pageCount: number) => string;
  /** Which rows are shown, e.g. "Showing 1 to 20 of 139" */
  rangeStatus: (from: number, to: number, total: number) => string;
  /** Label of the rows-per-page choice */
  pageSize: string;
  /** How many rows are selected (read out when it changes) */
  selectedCount: (count: number) => string;
  /** Name of the group holding `bulkActions` */
  bulkActions: string;
  /** Button that unselects every row */
  clearSelection: string;
  /** Shown while `loading` with no rows yet */
  loading: string;
  /** Shown when there are no rows and no `empty` is given */
  empty: string;
  /** Header of the summary row, in the first column when that column has no `summary` */
  summary: string;
  /** Name of the handle that resizes a column */
  resizeColumn: (column: string) => string;
}

const LABELS: DataTableLabels = {
  selectAll: "Select all rows on this page",
  selectRow: (row) => `Select ${row}`,
  details: "Details",
  expandRow: (row) => `Show details for ${row}`,
  collapseRow: (row) => `Hide details for ${row}`,
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  pageStatus: (page, pageCount) => `Page ${page} of ${pageCount}`,
  rangeStatus: (from, to, total) => `Showing ${from} to ${to} of ${total}`,
  pageSize: "Rows per page",
  selectedCount: (count) => `${count} selected`,
  bulkActions: "Actions for selected rows",
  clearSelection: "Clear selection",
  loading: "Loading…",
  empty: "No results",
  summary: "Total",
  resizeColumn: (column) => `Resize ${column}`,
};

export interface DataTableProps<Row> {
  /** Accessible name of the table */
  label: string;
  /** Pass a new array when the data changes; the sorted order is kept for the same array */
  rows: readonly Row[];
  /** The columns in the order shown; pinned columns move to their edge */
  columns: readonly DataTableColumn<Row>[];
  /** Stable id of a row; keeps selection across sorting and pages */
  getRowId: (row: Row) => string;

  /** Sorted column (controlled); `null` for none */
  sort?: DataTableSort | null;
  /** Starting sort when `sort` is not given (uncontrolled) */
  defaultSort?: DataTableSort | null;
  /** Called with the new sort, or null when sorting is turned off */
  onSortChange?: (sort: DataTableSort | null) => void;

  /** Rows per page (controlled). The page buttons hide when everything fits on one page */
  pageSize?: number;
  /** Rows per page at first (20) */
  defaultPageSize?: number;
  /** Called when a size is chosen from `pageSizeOptions` */
  onPageSizeChange?: (pageSize: number) => void;
  /** Offers these page sizes in a "Rows per page" choice below the table; changing it goes back to page 1 */
  pageSizeOptions?: readonly number[];
  /** Current page, from 1 (controlled) */
  page?: number;
  /** Starting page when `page` is not given, from 1 (uncontrolled) */
  defaultPage?: number;
  /** Called with the new page, from 1 */
  onPageChange?: (page: number) => void;
  /**
   * Total number of rows on the server. When set, `rows` is taken as the current page, already sorted:
   * the table neither sorts nor slices it. Fetch when `page` or `sort` changes (sorting also goes back to page 1).
   */
  rowCount?: number;

  /** Adds a checkbox column */
  selectable?: boolean;
  /** Ids of the selected rows (controlled) */
  selection?: readonly string[];
  /** Starting selected row ids when `selection` is not given (uncontrolled) */
  defaultSelection?: readonly string[];
  /** Called with every selected row id when the selection changes */
  onSelectionChange?: (selection: string[]) => void;
  /** What a row is called in its checkbox name; defaults to its id */
  rowLabel?: (row: Row) => string;
  /**
   * Actions for the selected rows (buttons, a menu), shown above the table with the count and a clear button
   * while any row is selected. `clear` empties the selection, for after the action is done
   */
  bulkActions?: (selection: string[], clear: () => void) => ReactNode;

  /**
   * Opens a row, e.g. in a `Drawer`. The `openColumn` cell becomes a button (Tab, Enter), and a press
   * anywhere else on the row opens it too, except on its controls or while selecting text
   */
  onRowOpen?: (row: Row) => void;
  /**
   * Content shown in a full-width row under a row when it is expanded. Adds a toggle button before
   * each row (`aria-expanded`); expansion is kept across sorting and pages.
   */
  renderExpanded?: (row: Row) => ReactNode;
  /** Ids of expanded rows (controlled) */
  expanded?: readonly string[];
  /** Starting expanded row ids when `expanded` is not given (uncontrolled) */
  defaultExpanded?: readonly string[];
  /** Called with every expanded row id when a row opens or closes */
  onExpandedChange?: (expanded: string[]) => void;
  /** Column whose cell opens the row; defaults to the first shown column */
  openColumn?: string;
  /** Id of the row that is open now; marked with `aria-current` */
  currentRow?: string;

  /** Ids of the columns to hide; share the state with `DataTableColumnPicker` */
  hiddenColumns?: readonly string[];

  /** Marks the table busy; with no rows, shows the loading message */
  loading?: boolean;
  /** Shown instead of the rows and announced */
  error?: ReactNode;
  /** Shown when there are no rows; defaults to `labels.empty` */
  empty?: ReactNode;

  /** Text the table writes itself. Pass them to translate */
  labels?: Partial<DataTableLabels>;
  /** Class of the root element, around the selection bar, table and pagination */
  className?: string;
  /**
   * Class of the box that scrolls the table. Give it a height (`max-height`) to keep the header row
   * in view while the rows scroll; it always scrolls sideways when the table is wider
   */
  scrollerClassName?: string;
  /** `compact` tightens the rows for scanning many at once (default `comfortable`) */
  density?: "comfortable" | "compact";
  /** Language of the text sort order, such as "sv" or "ko" (default: the browser's) */
  locale?: string;

  /**
   * Adds a handle to the end of each header to resize its column: drag it, or focus it and use the
   * arrow keys (Shift for bigger steps). Double-click or Enter returns the column to its own width.
   * A resized column cuts off what does not fit with an ellipsis.
   */
  resizableColumns?: boolean;
  /**
   * Order of the columns by `id`; columns not listed follow in their own order. Share the state
   * with `DataTableColumnPicker`, which moves columns, like `hiddenColumns`. Pinned columns still
   * go to their edge
   */
  columnOrder?: readonly string[];
  /** Widths in pixels by column `id`; columns not listed size to their content */
  columnWidths?: Readonly<Record<string, number>>;
  /** Starting widths when `columnWidths` is not given (uncontrolled) */
  defaultColumnWidths?: Readonly<Record<string, number>>;
  /** Called with every set width while a column is resized; debounce it to save */
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
}

const NONE: readonly string[] = [];
const NO_WIDTHS: Readonly<Record<string, number>> = {};
const MIN_WIDTH = 48;

// 같은 언어로 정렬하는 표가 많다 — 언어마다 한 번만 만든다
const collators = new Map<string, Intl.Collator>();
function collatorFor(locale: string | undefined) {
  const key = locale ?? "";
  let collator = collators.get(key);
  if (!collator) {
    collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
    collators.set(key, collator);
  }
  return collator;
}

const isEmpty = (value: SortValue) => value === null || value === undefined || value === "";

/** Empty values go last whichever the direction */
function compare(a: SortValue, b: SortValue, sign: number, collator: Intl.Collator) {
  if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
  if (typeof a === "string" && typeof b === "string") return collator.compare(a, b) * sign;
  return (Number(a) - Number(b)) * sign;
}

/**
 * 값을 한 번씩만 꺼내 정렬한다 — 비교마다 sortValue 를 부르면 n log n 번 불린다.
 * 같은 값끼리는 원래 순서를 지킨다 (안정 정렬).
 */
function sortRows<Row>(
  rows: readonly Row[],
  value: ((row: Row) => SortValue) | undefined,
  direction: SortDirection | undefined,
  locale?: string,
): readonly Row[] {
  if (!value) return rows;
  const sign = direction === "desc" ? -1 : 1;
  const collator = collatorFor(locale);
  const keyed = rows.map((row) => ({ row, key: value(row) }));
  keyed.sort((a, b) => compare(a.key, b.key, sign, collator));
  return keyed.map((entry) => entry.row);
}

const NEXT_DIRECTION: Record<"none" | SortDirection, SortDirection | null> = {
  none: "asc",
  asc: "desc",
  desc: null,
};

/**
 * A table of records with sorting, pagination and row selection. Native table semantics:
 * sort buttons sit in the column headers with `aria-sort`, and the page and selection changes are announced.
 * Sorts and pages in the browser, or hands both to your server with `rowCount`.
 */
export function DataTable<Row>({
  label,
  rows,
  columns,
  getRowId,
  sort: controlledSort,
  defaultSort = null,
  onSortChange,
  pageSize: controlledPageSize,
  defaultPageSize = 20,
  onPageSizeChange,
  pageSizeOptions,
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  rowCount,
  selectable = false,
  selection: controlledSelection,
  defaultSelection = NONE,
  onSelectionChange,
  rowLabel,
  bulkActions,
  onRowOpen,
  renderExpanded,
  expanded: controlledExpanded,
  defaultExpanded = NONE,
  onExpandedChange,
  openColumn,
  currentRow,
  hiddenColumns = NONE,
  loading = false,
  error,
  empty,
  labels: labelOverrides,
  className,
  scrollerClassName,
  density = "comfortable",
  locale,
  resizableColumns = false,
  columnWidths: controlledWidths,
  defaultColumnWidths = NO_WIDTHS,
  onColumnWidthsChange,
  columnOrder,
}: DataTableProps<Row>) {
  const labels = { ...LABELS, ...labelOverrides };
  const [sort, setSort] = useControllable(controlledSort, defaultSort, onSortChange);
  const [page, setPage] = useControllable(controlledPage, defaultPage, onPageChange);
  const [pageSize, setPageSize] = useControllable(
    controlledPageSize,
    defaultPageSize,
    onPageSizeChange,
  );
  const [selection, setSelection] = useControllable<readonly string[]>(
    controlledSelection,
    defaultSelection,
    onSelectionChange as ((selection: readonly string[]) => void) | undefined,
  );

  const [expanded, setExpanded] = useControllable<readonly string[]>(
    controlledExpanded,
    defaultExpanded,
    onExpandedChange as ((expanded: readonly string[]) => void) | undefined,
  );
  const [widths, setWidths] = useControllable<Readonly<Record<string, number>>>(
    controlledWidths,
    defaultColumnWidths,
    onColumnWidthsChange as ((widths: Readonly<Record<string, number>>) => void) | undefined,
  );
  const resizeTo = (id: string, width: number | null) => {
    const next = { ...widths };
    if (width === null) delete next[id];
    else next[id] = width;
    setWidths(next);
  };
  const expandable = renderExpanded !== undefined;
  const open = new Set(expanded);
  const toggleExpanded = (id: string) =>
    setExpanded(open.has(id) ? expanded.filter((e) => e !== id) : [...expanded, id]);
  const detailsId = useId();

  const manual = rowCount !== undefined;
  const total = manual ? rowCount : rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  // 행이 줄어 지금 쪽이 사라졌으면 마지막 쪽을 보인다
  const current = Math.min(Math.max(1, page), pageCount);

  // 정렬은 행이나 정렬 기준이 바뀔 때만 — 선택·펼치기처럼 자주 바뀌는 상태마다 수천 행을 다시 정렬하지 않게.
  // columns 는 렌더마다 새로 만들어지는 일이 흔해 의존성에서 뺀다 (sortValue 는 행만 보고 값을 내는 함수)
  const sortKey = manual || !sort ? "" : `${sort.direction}:${sort.column}:${locale ?? ""}`;
  const sortValue = sort ? columns.find((c) => c.id === sort.column)?.sortValue : undefined;
  const sorted = useMemo(
    () => sortRows(rows, sortKey ? sortValue : undefined, sort?.direction, locale),
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- sortKey 가 sort 를, rows 가 데이터를 대신한다
    [rows, sortKey],
  );
  const visible = manual ? rows : sorted.slice((current - 1) * pageSize, current * pageSize);

  const toggleSort = (column: string) => {
    const now = sort?.column === column ? sort.direction : "none";
    const direction = NEXT_DIRECTION[now];
    // 순서가 바뀌면 1쪽부터 (서버라면 두 값이 함께 바뀐 뒤에 한 번 받아 오면 된다)
    if (current !== 1) setPage(1);
    setSort(direction ? { column, direction } : null);
  };

  const selected = new Set(selection);
  const pageIds = visible.map(getRowId);
  const pageSelected = pageIds.filter((id) => selected.has(id)).length;
  const allOnPage = pageIds.length > 0 && pageSelected === pageIds.length;

  const togglePage = () => {
    const next = new Set(selection);
    for (const id of pageIds) {
      if (allOnPage) next.delete(id);
      else next.add(id);
    }
    setSelection([...next]);
  };
  const toggleRow = (id: string) =>
    setSelection(selected.has(id) ? selection.filter((s) => s !== id) : [...selection, id]);

  // 고정 열은 그 가장자리로 옮긴다 — sticky 는 앞(뒤)에 고정되지 않은 열이 끼면 겹친다
  // 순서는 열 고르기가 바꾸고 표는 따르기만 한다 (hiddenColumns 와 같다)
  const shown = orderColumns(columns, columnOrder).filter(
    (c) => c.hideable === false || !hiddenColumns.includes(c.id),
  );
  const ordered = [
    ...shown.filter((c) => c.pin === "start"),
    ...shown.filter((c) => !c.pin),
    ...shown.filter((c) => c.pin === "end"),
  ];
  // 행을 여는 버튼이 들어갈 칸 — 정한 열이 숨겨졌으면 보이는 첫 열
  const opener = ordered.find((c) => c.id === openColumn)?.id ?? ordered[0]?.id;
  const lastStart = ordered.findLast((c) => c.pin === "start")?.id;
  const firstEnd = ordered.find((c) => c.pin === "end")?.id;
  // 앞에 고정한 열이 있으면 체크박스 열도 함께 붙인다
  const pinSelect = selectable && lastStart !== undefined;
  const pinExpand = renderExpanded !== undefined && lastStart !== undefined;
  const tableRef = useRef<HTMLTableElement>(null);
  const { pinStyle, stick } = usePinOffsets(tableRef, ordered, pinSelect, pinExpand);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollable = useOverflows(scrollerRef);
  const pinned = (id: string, columnPin: "start" | "end" | undefined) => {
    // 좁은 상자에서는 고정을 푼다 — 고정 열이 폭을 거의 다 차지하면 나머지가 틈으로만 보인다
    const pin = stick ? columnPin : undefined;
    // 정한 너비는 머리·몸통 칸 모두에 — max-width 까지 걸어야 내용(줄바꿈 없음)보다 좁게 줄어든다
    const width = resizableColumns ? widths[id] : undefined;
    const sized: CSSProperties | undefined =
      width === undefined ? undefined : { width, minWidth: width, maxWidth: width };
    return {
      "data-pin": pin,
      "data-pin-edge":
        (pin === "start" && id === lastStart) || (pin === "end" && id === firstEnd)
          ? ""
          : undefined,
      "data-sized": sized ? "" : undefined,
      style: pin || sized ? { ...(pin ? pinStyle(id, pin) : undefined), ...sized } : undefined,
    };
  };
  const selectPin =
    pinSelect && stick
      ? {
          "data-pin": "start" as const,
          style: pinStyle(SELECT, "start"),
        }
      : {};
  // 펼치기 열은 체크박스 열 다음 — 앞에 고정한 열이 있으면 함께 붙는다
  const expandPin =
    pinExpand && stick ? { "data-pin": "start" as const, style: pinStyle(EXPAND, "start") } : {};

  const span = ordered.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);
  const message = error ?? (loading && rows.length === 0 ? labels.loading : null);
  // 합계 행 — 값을 낼 열이 보이고, 보일 행이 있을 때만
  const hasSummary = message === null && rows.length > 0 && ordered.some((c) => c.summary);
  const showPages = pageCount > 1 && !error;
  // 고를 수 있는 크기가 있으면 한 쪽에 다 들어가도 아래 줄은 남긴다 (가장 작은 크기보다 많을 때)
  const showSizes = pageSizeOptions !== undefined && !error && total > Math.min(...pageSizeOptions);
  const showPagination = showPages || showSizes;
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(total, current * pageSize);
  const sizeId = useId();
  // 지금 크기가 목록에 없으면 끼워 넣는다 — 고르기가 실제와 다른 값을 보이지 않게
  const sizes = pageSizeOptions
    ? [...new Set([...pageSizeOptions, pageSize])].toSorted((a, b) => a - b)
    : [];

  return (
    <div className={cx(css.root, className)}>
      {selectable && (
        <div className={css.selectionBar} data-empty={selection.length === 0 || undefined}>
          {/* 늘 붙여 둔다 — 새로 붙은 live region 은 읽히지 않는다 */}
          <p className={css.status} aria-live="polite">
            {selection.length > 0 ? labels.selectedCount(selection.length) : ""}
          </p>
          {selection.length > 0 && (
            // fieldset 은 입력 필드 묶음이다 — 버튼 묶음이라 group 을 쓴다
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            <div role="group" aria-label={labels.bulkActions} className={css.bulkActions}>
              {bulkActions?.([...selection], () => setSelection([]))}
              <button type="button" className={css.pageButton} onClick={() => setSelection([])}>
                {labels.clearSelection}
              </button>
            </div>
          )}
        </div>
      )}
      {/* 넘칠 때만 Tab 으로 들어와 화살표로 스크롤할 수 있게 — 안에 포커스할 것이 없는 표도 있다 */}
      <div
        ref={scrollerRef}
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? "region" : undefined}
        aria-label={scrollable ? label : undefined}
        className={cx(css.scroller, scrollerClassName)}
      >
        <table
          ref={tableRef}
          className={css.table}
          data-density={density}
          aria-label={label}
          aria-busy={loading || undefined}
        >
          <thead>
            <tr>
              {selectable && (
                <th
                  scope="col"
                  data-column={SELECT}
                  {...selectPin}
                  className={cx(css.headerCell, css.checkCell)}
                >
                  <Checkbox
                    label={labels.selectAll}
                    checked={allOnPage}
                    indeterminate={pageSelected > 0 && !allOnPage}
                    disabled={pageIds.length === 0}
                    onChange={togglePage}
                  />
                </th>
              )}
              {expandable && (
                <th
                  scope="col"
                  data-column={EXPAND}
                  {...expandPin}
                  className={cx(css.headerCell, css.checkCell)}
                >
                  <span className={visuallyHidden}>{labels.details}</span>
                </th>
              )}
              {ordered.map((column) => {
                const direction = sort?.column === column.id ? sort.direction : undefined;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={
                      direction === "asc"
                        ? "ascending"
                        : direction === "desc"
                          ? "descending"
                          : undefined
                    }
                    data-align={column.align}
                    data-column={column.id}
                    {...pinned(column.id, column.pin)}
                    className={cx(css.headerCell, column.headerClassName)}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        className={css.sortButton}
                        onClick={() => toggleSort(column.id)}
                      >
                        {column.header}
                        <span
                          aria-hidden="true"
                          className={css.sortMark}
                          data-direction={direction}
                        >
                          {direction === "desc" ? "↓" : "↑"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                    {resizableColumns && column.resizable !== false && (
                      <ResizeHandle
                        label={labels.resizeColumn(columnTitle(column))}
                        min={column.minWidth ?? MIN_WIDTH}
                        onResize={(next) => resizeTo(column.id, next)}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {message !== null && message !== undefined ? (
              <tr>
                <td colSpan={span} className={css.message} role={error ? "alert" : undefined}>
                  {message}
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={span} className={css.message}>
                  {empty ?? labels.empty}
                </td>
              </tr>
            ) : (
              visible.map((row) => {
                const id = getRowId(row);
                const checked = selected.has(id);
                return (
                  <Fragment key={id}>
                    <tr
                      data-selected={checked || undefined}
                      data-openable={onRowOpen ? "" : undefined}
                      aria-current={currentRow === id || undefined}
                      onClick={
                        onRowOpen
                          ? (event) => {
                              // 칸 안의 컨트롤을 누른 것, 글자를 드래그해 고른 것은 행을 열지 않는다
                              if ((event.target as Element).closest(INTERACTIVE)) return;
                              if (window.getSelection()?.toString()) return;
                              // 포커스를 행의 열기 버튼에 둔다 — Drawer 가 닫히면 포커스가 페이지 맨 앞이 아니라 이 행으로 돌아온다
                              event.currentTarget
                                .querySelector<HTMLElement>("[data-row-open]")
                                ?.focus({ preventScroll: true });
                              onRowOpen(row);
                            }
                          : undefined
                      }
                    >
                      {selectable && (
                        <td {...selectPin} className={css.checkCell}>
                          <Checkbox
                            label={labels.selectRow(rowLabel?.(row) ?? id)}
                            checked={checked}
                            onChange={() => toggleRow(id)}
                          />
                        </td>
                      )}
                      {expandable && (
                        <td {...expandPin} className={css.checkCell}>
                          <button
                            type="button"
                            className={css.expandButton}
                            aria-expanded={open.has(id)}
                            aria-controls={open.has(id) ? `${detailsId}-${id}` : undefined}
                            aria-label={(open.has(id) ? labels.collapseRow : labels.expandRow)(
                              rowLabel?.(row) ?? id,
                            )}
                            onClick={() => toggleExpanded(id)}
                          >
                            <span aria-hidden="true" className={css.expandMark} />
                          </button>
                        </td>
                      )}
                      {ordered.map((column) => (
                        <td
                          key={column.id}
                          data-align={column.align}
                          {...pinned(column.id, column.pin)}
                          className={cx(css.cell, column.cellClassName)}
                        >
                          {onRowOpen && column.id === opener ? (
                            <button
                              type="button"
                              className={css.openButton}
                              data-row-open=""
                              onClick={() => onRowOpen(row)}
                            >
                              {column.cell(row)}
                            </button>
                          ) : (
                            column.cell(row)
                          )}
                        </td>
                      ))}
                    </tr>
                    {expandable && open.has(id) && (
                      <tr className={css.detailsRow}>
                        <td id={`${detailsId}-${id}`} colSpan={span} className={css.details}>
                          {renderExpanded(row)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
          {hasSummary && (
            <tfoot>
              <tr className={css.summaryRow}>
                {selectable && <td {...selectPin} className={cx(css.cell, css.checkCell)} />}
                {expandable && <td {...expandPin} className={cx(css.cell, css.checkCell)} />}
                {ordered.map((column, index) => {
                  // 첫 열에 합계 값이 없으면 그 자리가 행의 이름("Total")
                  if (index === 0 && !column.summary)
                    return (
                      <th
                        key={column.id}
                        scope="row"
                        data-align={column.align}
                        {...pinned(column.id, column.pin)}
                        className={cx(css.cell, column.cellClassName)}
                      >
                        {labels.summary}
                      </th>
                    );
                  return (
                    <td
                      key={column.id}
                      data-align={column.align}
                      {...pinned(column.id, column.pin)}
                      className={cx(css.cell, column.cellClassName)}
                    >
                      {column.summary?.(rows)}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {showPagination && (
        <div className={css.footer}>
          <span className={css.pageStatus}>{labels.rangeStatus(from, to, total)}</span>
          {showSizes && (
            <span className={css.pagination}>
              <label htmlFor={sizeId}>{labels.pageSize}</label>
              <select
                id={sizeId}
                className={css.pageSize}
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                {sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </span>
          )}
          {showPages && (
            <nav aria-label={labels.pagination} className={css.pagination}>
              <button
                type="button"
                className={css.pageButton}
                disabled={current <= 1}
                onClick={() => setPage(current - 1)}
              >
                {labels.previousPage}
              </button>
              <span aria-live="polite" className={css.pageStatus}>
                {labels.pageStatus(current, pageCount)}
              </span>
              <button
                type="button"
                className={css.pageButton}
                disabled={current >= pageCount}
                onClick={() => setPage(current + 1)}
              >
                {labels.nextPage}
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

/** Key of the checkbox column among the pinned offsets */
const SELECT = "__select";
const EXPAND = "__expand";

/** 행 누르기를 열기로 보지 않는 것: 칸 안의 컨트롤 */
const INTERACTIVE =
  "a, button, input, label, select, textarea, summary, [role='button'], [contenteditable]";

const headerWidth = (table: HTMLTableElement, id: string) =>
  table.querySelector<HTMLElement>(`thead th[data-column="${CSS.escape(id)}"]`)?.offsetWidth ?? 0;

/**
 * Where each pinned column sticks: the widths of the pinned columns before it (after it, for `end`).
 * Measured from the header cells, again whenever the table or its scroll box resizes. `stick` is
 * false while the pinned columns would take more than half of the scroll box.
 */
function usePinOffsets(
  ref: React.RefObject<HTMLTableElement | null>,
  columns: readonly { id: string; pin?: "start" | "end" }[],
  pinSelect: boolean,
  pinExpand = false,
) {
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  const [stick, setStick] = useState(true);
  const starts = [
    ...(pinSelect ? [SELECT] : []),
    ...(pinExpand ? [EXPAND] : []),
    ...columns.filter((c) => c.pin === "start").map((c) => c.id),
  ];
  const ends = columns.filter((c) => c.pin === "end").map((c) => c.id);
  // 배열은 렌더마다 새로 만들어진다 — 내용이 바뀔 때만 다시 잰다
  const layout = JSON.stringify([starts, ends]);

  useLayoutEffect(() => {
    const table = ref.current;
    const [startIds, endIds] = JSON.parse(layout) as [string[], string[]];
    if (!table || startIds.length + endIds.length === 0) return;
    const measure = () => {
      const next: Record<string, number> = {};
      let at = 0;
      for (const id of startIds) {
        next[id] = at;
        at += headerWidth(table, id);
      }
      let end = 0;
      for (const id of endIds.toReversed()) {
        next[id] = end;
        end += headerWidth(table, id);
      }
      setOffsets((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      // 가로로 넘칠 때, 고정 열이 보이는 폭의 절반을 넘으면 붙이지 않는다 (폰 너비에서 스크롤할 틈이 거의 사라진다).
      // 넘치지 않으면 고정은 보이는 차이가 없다 — 100% 너비로 늘어난 열 너비로 판단하지 않는다
      const box = table.parentElement?.clientWidth ?? 0;
      setStick(box === 0 || table.offsetWidth <= box || at + end <= box / 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    // 표가 상자보다 넓으면 상자가 줄어도 표 크기는 그대로다 — 상자도 지켜본다
    if (table.parentElement) observer.observe(table.parentElement);
    // 표 너비는 그대로인데 고정 열만 넓어지는 때(열 너비 조절)도 있다 — 고정 열 머리 칸도 지켜본다
    for (const id of [...startIds, ...endIds]) {
      const cell = table.querySelector(`thead th[data-column="${CSS.escape(id)}"]`);
      if (cell) observer.observe(cell);
    }
    return () => observer.disconnect();
  }, [ref, layout]);

  // 잰 너비라 인라인으로 — Popover 의 left·top 과 같은 이유
  const pinStyle = (id: string, pin: "start" | "end"): CSSProperties =>
    pin === "start" ? { insetInlineStart: offsets[id] ?? 0 } : { insetInlineEnd: offsets[id] ?? 0 };
  return { pinStyle, stick };
}

const KEY_STEP = 16;
const BIG_STEP = 64;

/**
 * 열 너비 손잡이 — 포커스할 수 있는 window splitter. 값은 머리 칸의 실제 너비(잰 값)라
 * 정하지 않은 열도, 내용 때문에 덜 줄어든 열도 읽히는 숫자가 화면과 같다.
 */
function ResizeHandle({
  label,
  min,
  onResize,
}: {
  label: string;
  min: number;
  onResize: (width: number | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const drag = useRef<{ x: number; width: number; sign: number } | null>(null);

  useLayoutEffect(() => {
    const cell = ref.current?.parentElement;
    if (!cell) return;
    const measure = () => setNow(Math.round(cell.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(cell);
    return () => observer.disconnect();
  }, []);

  // 오른쪽에서 왼쪽으로 쓰는 문서에서는 끝 가장자리가 왼쪽이다
  const sign = () => {
    const cell = ref.current?.parentElement;
    return cell && getComputedStyle(cell).direction === "rtl" ? -1 : 1;
  };
  const current = () =>
    Math.round(ref.current?.parentElement?.getBoundingClientRect().width ?? now);
  const to = (width: number) => onResize(Math.max(min, Math.round(width)));

  return (
    // hr 은 포커스·값을 가질 수 없다 — 움직이는 구분선(window splitter)은 role 로
    <div
      ref={ref}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={now}
      aria-valuemin={min}
      tabIndex={0}
      className={css.resizeHandle}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, width: current(), sign: sign() };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (start) to(start.width + (event.clientX - start.x) * start.sign);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onDoubleClick={() => onResize(null)}
      onKeyDown={(event) => {
        const step = event.shiftKey ? BIG_STEP : KEY_STEP;
        const grow = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (grow !== undefined) {
          event.preventDefault();
          to(current() + grow * sign() * step);
        } else if (event.key === "Enter") {
          event.preventDefault();
          onResize(null);
        }
      }}
    />
  );
}

function Checkbox({
  label,
  checked,
  indeterminate = false,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  // indeterminate 는 속성이 아니라 DOM 프로퍼티로만 정할 수 있다
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      className={css.checkbox}
    />
  );
}
