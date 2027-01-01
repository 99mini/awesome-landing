import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./saved-views.css";

export interface SavedView {
  id: string;
  label: string;
  /** Rows the view would show; shown and read after its name */
  count?: number;
}

export interface SavedViewsLabels {
  /** Button that saves the current filters as a view */
  save: string;
}

const LABELS: SavedViewsLabels = { save: "Save view" };

export interface SavedViewsProps {
  /** Name of the group, e.g. "Order views" */
  label: string;
  views: readonly SavedView[];
  /** The view the current filters match, or null when they match none (see `sameFilters`) */
  activeView?: string | null;
  /** Called with the id of the view pressed; apply its filters here */
  onViewSelect?: (id: string) => void;
  /** @deprecated Use `activeView`. Removed in 1.0 */
  current?: string | null;
  /** @deprecated Use `onViewSelect`, like `onNodeSelect` and `onRowOpen`. Removed in 1.0 */
  onSelect?: (id: string) => void;
  /** Shows a save button while the filters match no view; asking for a name is up to you */
  onSave?: () => void;
  /** Formats counts (default: as they are) */
  formatCount?: (count: number) => ReactNode;
  labels?: Partial<SavedViewsLabels>;
  className?: string;
}

/**
 * Filter presets as a row of toggle buttons above a list: the one matching the current filters is
 * pressed, and a save button appears when the filters match none.
 */
export function SavedViews({
  label,
  views,
  activeView,
  onViewSelect,
  current: oldActiveView,
  onSelect: oldOnViewSelect,
  onSave,
  formatCount,
  labels: labelOverrides,
  className,
}: SavedViewsProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const current = activeView === undefined ? (oldActiveView ?? null) : activeView;
  const select = onViewSelect ?? oldOnViewSelect;
  return (
    <fieldset aria-label={label} className={cx(css.root, className)}>
      {views.map((view) => (
        <button
          key={view.id}
          type="button"
          className={css.view}
          aria-pressed={current === view.id}
          onClick={() => select?.(view.id)}
        >
          {/* 숫자는 보이는 글자 그대로 이름에 들어간다 ("Needs action 25") — flex 칸 사이에 빈칸이 들어간다 */}
          <span>{view.label}</span>
          {view.count !== undefined && (
            <span className={css.count}>{formatCount ? formatCount(view.count) : view.count}</span>
          )}
        </button>
      ))}
      {onSave && current === null && (
        <button type="button" className={cx(css.view, css.save)} onClick={onSave}>
          {labels.save}
        </button>
      )}
    </fieldset>
  );
}
