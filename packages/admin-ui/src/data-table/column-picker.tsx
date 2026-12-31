import { Popover } from "@99mini/interactions";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./column-picker.css";
import { columnTitle, orderColumns, type DataTableColumn } from "./data-table";

export interface DataTableColumnPickerLabels {
  /** Content of the button that opens it */
  trigger: string;
  /** Accessible name of the panel */
  panel: string;
  /** Name of the button that moves a column one place earlier */
  moveUp: (column: string) => string;
  /** Name of the button that moves a column one place later */
  moveDown: (column: string) => string;
  /** Button at the end of the panel that puts the columns back (with `onReset`) */
  reset: string;
}

const NONE: readonly string[] = [];

const LABELS: DataTableColumnPickerLabels = {
  trigger: "Columns",
  panel: "Show columns",
  moveUp: (column) => `Move ${column} up`,
  moveDown: (column) => `Move ${column} down`,
  reset: "Reset columns",
};

export interface DataTableColumnPickerProps<Row> {
  /** The same columns as the table's */
  columns: readonly DataTableColumn<Row>[];
  /** Ids of the hidden columns; pass the same array to the table's `hiddenColumns` */
  hiddenColumns?: readonly string[];
  /** Called with every hidden column id when a column is shown or hidden */
  onHiddenColumnsChange?: (hiddenColumns: string[]) => void;
  /** @deprecated Use `hiddenColumns`, the name the table uses. Removed in 1.0 */
  hidden?: readonly string[];
  /** @deprecated Use `onHiddenColumnsChange`. Removed in 1.0 */
  onHiddenChange?: (hidden: string[]) => void;
  /**
   * Order of the columns by `id`; pass the same array to the table's `columnOrder`. With
   * `onColumnOrderChange`, each column gets buttons that move it up and down
   */
  columnOrder?: readonly string[];
  /** Called with every column id in the new order when a column is moved */
  onColumnOrderChange?: (columnOrder: string[]) => void;
  /**
   * Adds a "Reset columns" button at the end of the panel. Put back what you keep: the hidden
   * columns, the order and the table's `columnWidths`
   */
  onReset?: () => void;
  /** Replaces the button content (`labels.trigger`) */
  trigger?: ReactNode;
  labels?: Partial<DataTableColumnPickerLabels>;
  className?: string;
  panelClassName?: string;
}

/**
 * A button that opens a checklist of the table's columns. Columns with `hideable: false` are left out,
 * and the last shown column cannot be hidden.
 */
export function DataTableColumnPicker<Row>({
  columns,
  hiddenColumns,
  onHiddenColumnsChange,
  hidden: legacyHidden,
  onHiddenChange,
  columnOrder,
  onColumnOrderChange,
  onReset,
  trigger,
  labels: labelOverrides,
  className,
  panelClassName,
}: DataTableColumnPickerProps<Row>) {
  const labels = { ...LABELS, ...labelOverrides };
  // 옛 이름(hidden·onHiddenChange)도 1.0 전까지 받는다
  const hidden = hiddenColumns ?? legacyHidden ?? NONE;
  const change = (next: string[]) => {
    onHiddenColumnsChange?.(next);
    onHiddenChange?.(next);
  };
  const shownCount = columns.filter((c) => c.hideable === false || !hidden.includes(c.id)).length;

  const ordered = orderColumns(columns, columnOrder);
  const listed = ordered.filter((column) => column.hideable !== false);
  const listRef = useRef<HTMLUListElement>(null);
  // 옮긴 뒤 같은 열의 같은 버튼으로 포커스를 돌려놓는다 — 줄이 다시 놓이면 포커스가 빠질 수 있다
  const refocus = useRef<{ id: string; dir: "up" | "down" } | null>(null);
  useLayoutEffect(() => {
    const target = refocus.current;
    if (!target) return;
    refocus.current = null;
    const row = listRef.current?.querySelector(`[data-column="${CSS.escape(target.id)}"]`);
    const same = row?.querySelector<HTMLButtonElement>(`[data-move="${target.dir}"]`);
    // 끝에 닿아 그 버튼이 꺼졌으면 반대쪽 버튼으로
    const other = row?.querySelector<HTMLButtonElement>(
      `[data-move="${target.dir === "up" ? "down" : "up"}"]`,
    );
    (same && !same.disabled ? same : other)?.focus();
  });
  // 목록에 보이는 열(숨길 수 있는 열)끼리 자리를 바꾸고, 전체 순서로 알린다
  const move = (id: string, dir: "up" | "down") => {
    const at = listed.findIndex((c) => c.id === id);
    const neighbor = listed[dir === "up" ? at - 1 : at + 1];
    if (!neighbor || !onColumnOrderChange) return;
    const ids = ordered.map((c) => c.id);
    const from = ids.indexOf(id);
    const to = ids.indexOf(neighbor.id);
    [ids[from], ids[to]] = [neighbor.id, id];
    refocus.current = { id, dir };
    onColumnOrderChange(ids);
  };

  return (
    <Popover
      trigger={trigger ?? labels.trigger}
      label={labels.panel}
      placement="bottom"
      className={className}
      panelClassName={cx(css.panel, panelClassName)}
    >
      <ul ref={listRef} className={css.list}>
        {listed.map((column, index) => {
          const shown = !hidden.includes(column.id);
          const title = columnTitle(column);
          return (
            <li key={column.id} data-column={column.id} className={css.row}>
              <label className={css.option}>
                <input
                  type="checkbox"
                  checked={shown}
                  // 마지막 하나는 숨길 수 없다 — 빈 표가 된다
                  disabled={shown && shownCount === 1}
                  className={css.checkbox}
                  onChange={() =>
                    change(shown ? [...hidden, column.id] : hidden.filter((id) => id !== column.id))
                  }
                />
                {title}
              </label>
              {onColumnOrderChange && (
                <span className={css.moves}>
                  <button
                    type="button"
                    data-move="up"
                    aria-label={labels.moveUp(title)}
                    disabled={index === 0}
                    className={css.move}
                    onClick={() => move(column.id, "up")}
                  >
                    <span aria-hidden="true">↑</span>
                  </button>
                  <button
                    type="button"
                    data-move="down"
                    aria-label={labels.moveDown(title)}
                    disabled={index === listed.length - 1}
                    className={css.move}
                    onClick={() => move(column.id, "down")}
                  >
                    <span aria-hidden="true">↓</span>
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {onReset && (
        <button type="button" className={css.reset} onClick={onReset}>
          {labels.reset}
        </button>
      )}
    </Popover>
  );
}
