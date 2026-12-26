import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useControllable } from "../lib/use-controllable";
import * as css from "./data-table.css";

export type SortDirection = "asc" | "desc";

export interface DataTableSort {
  /** `id` of the sorted column */
  column: string;
  direction: SortDirection;
}

export type SortValue = string | number | Date | null | undefined;

export interface DataTableColumn<Row> {
  id: string;
  /** Header content; also the name of its sort button */
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable. Empty values (null, undefined) always go last */
  sortValue?: (row: Row) => SortValue;
  /** `end` for numbers and amounts */
  align?: "start" | "end";
  /** Header cell class */
  headerClassName?: string;
  /** Body cell class */
  cellClassName?: string;
}

export interface DataTableLabels {
  /** Name of the checkbox that selects every row on the page */
  selectAll: string;
  /** Name of a row's checkbox, from its `rowLabel` */
  selectRow: (row: string) => string;
  /** Name of the pagination landmark */
  pagination: string;
  previousPage: string;
  nextPage: string;
  /** Current page out of all pages */
  pageStatus: (page: number, pageCount: number) => string;
  /** How many rows are selected (read out when it changes) */
  selectedCount: (count: number) => string;
  loading: string;
  empty: string;
}

const LABELS: DataTableLabels = {
  selectAll: "Select all rows on this page",
  selectRow: (row) => `Select ${row}`,
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  pageStatus: (page, pageCount) => `Page ${page} of ${pageCount}`,
  selectedCount: (count) => `${count} selected`,
  loading: "Loading…",
  empty: "No results",
};

export interface DataTableProps<Row> {
  /** Accessible name of the table */
  label: string;
  rows: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  /** Stable id of a row; keeps selection across sorting and pages */
  getRowId: (row: Row) => string;

  /** Sorted column (controlled); `null` for none */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;

  /** Rows per page. The pagination hides when everything fits on one page */
  pageSize?: number;
  /** Current page, from 1 (controlled) */
  page?: number;
  defaultPage?: number;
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
  defaultSelection?: readonly string[];
  onSelectionChange?: (selection: string[]) => void;
  /** What a row is called in its checkbox name; defaults to its id */
  rowLabel?: (row: Row) => string;

  /** Marks the table busy; with no rows, shows the loading message */
  loading?: boolean;
  /** Shown instead of the rows and announced */
  error?: ReactNode;
  /** Shown when there are no rows; defaults to `labels.empty` */
  empty?: ReactNode;

  labels?: Partial<DataTableLabels>;
  className?: string;
}

const NONE: readonly string[] = [];

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

const isEmpty = (value: SortValue) => value === null || value === undefined || value === "";

/** Empty values go last whichever the direction */
function compare(a: SortValue, b: SortValue, sign: number) {
  if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
  if (typeof a === "string" && typeof b === "string") return collator.compare(a, b) * sign;
  return (Number(a) - Number(b)) * sign;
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
  pageSize = 20,
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  rowCount,
  selectable = false,
  selection: controlledSelection,
  defaultSelection = NONE,
  onSelectionChange,
  rowLabel,
  loading = false,
  error,
  empty,
  labels: labelOverrides,
  className,
}: DataTableProps<Row>) {
  const labels = { ...LABELS, ...labelOverrides };
  const [sort, setSort] = useControllable(controlledSort, defaultSort, onSortChange);
  const [page, setPage] = useControllable(controlledPage, defaultPage, onPageChange);
  const [selection, setSelection] = useControllable<readonly string[]>(
    controlledSelection,
    defaultSelection,
    onSelectionChange as ((selection: readonly string[]) => void) | undefined,
  );

  const manual = rowCount !== undefined;
  const total = manual ? rowCount : rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  // 행이 줄어 지금 쪽이 사라졌으면 마지막 쪽을 보인다
  const current = Math.min(Math.max(1, page), pageCount);

  let visible = rows;
  if (!manual) {
    const column = sort && columns.find((c) => c.id === sort.column);
    if (sort && column?.sortValue) {
      const value = column.sortValue;
      const sign = sort.direction === "asc" ? 1 : -1;
      // 같은 값끼리는 원래 순서를 지킨다 (안정 정렬)
      visible = rows.toSorted((a, b) => compare(value(a), value(b), sign));
    }
    visible = visible.slice((current - 1) * pageSize, current * pageSize);
  }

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

  const span = columns.length + (selectable ? 1 : 0);
  const message = error ?? (loading && rows.length === 0 ? labels.loading : null);
  const showPagination = pageCount > 1 && !error;

  return (
    <div className={cx(css.root, className)}>
      <div className={css.scroller}>
        <table className={css.table} aria-label={label} aria-busy={loading || undefined}>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className={cx(css.headerCell, css.checkCell)}>
                  <Checkbox
                    label={labels.selectAll}
                    checked={allOnPage}
                    indeterminate={pageSelected > 0 && !allOnPage}
                    disabled={pageIds.length === 0}
                    onChange={togglePage}
                  />
                </th>
              )}
              {columns.map((column) => {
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
                  <tr key={id} data-selected={checked || undefined}>
                    {selectable && (
                      <td className={css.checkCell}>
                        <Checkbox
                          label={labels.selectRow(rowLabel?.(row) ?? id)}
                          checked={checked}
                          onChange={() => toggleRow(id)}
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        data-align={column.align}
                        className={cx(css.cell, column.cellClassName)}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className={css.footer}>
        <p className={css.status} aria-live="polite">
          {selectable && selection.length > 0 ? labels.selectedCount(selection.length) : ""}
        </p>
        {showPagination && (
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
    </div>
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
