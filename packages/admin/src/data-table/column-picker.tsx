import { Popover } from "@99mini/interactions";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./column-picker.css";
import { columnTitle, type DataTableColumn } from "./data-table";

export interface DataTableColumnPickerLabels {
  /** Content of the button that opens it */
  trigger: string;
  /** Accessible name of the panel */
  panel: string;
}

const LABELS: DataTableColumnPickerLabels = { trigger: "Columns", panel: "Show columns" };

export interface DataTableColumnPickerProps<Row> {
  /** The same columns as the table's */
  columns: readonly DataTableColumn<Row>[];
  /** Ids of the hidden columns; pass the same array to the table's `hiddenColumns` */
  hidden: readonly string[];
  onHiddenChange: (hidden: string[]) => void;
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
  hidden,
  onHiddenChange,
  trigger,
  labels: labelOverrides,
  className,
  panelClassName,
}: DataTableColumnPickerProps<Row>) {
  const labels = { ...LABELS, ...labelOverrides };
  const shownCount = columns.filter((c) => c.hideable === false || !hidden.includes(c.id)).length;

  return (
    <Popover
      trigger={trigger ?? labels.trigger}
      label={labels.panel}
      placement="bottom"
      className={className}
      panelClassName={cx(css.panel, panelClassName)}
    >
      <ul className={css.list}>
        {columns
          .filter((column) => column.hideable !== false)
          .map((column) => {
            const shown = !hidden.includes(column.id);
            return (
              <li key={column.id}>
                <label className={css.option}>
                  <input
                    type="checkbox"
                    checked={shown}
                    // 마지막 하나는 숨길 수 없다 — 빈 표가 된다
                    disabled={shown && shownCount === 1}
                    className={css.checkbox}
                    onChange={() =>
                      onHiddenChange(
                        shown ? [...hidden, column.id] : hidden.filter((id) => id !== column.id),
                      )
                    }
                  />
                  {columnTitle(column)}
                </label>
              </li>
            );
          })}
      </ul>
    </Popover>
  );
}
