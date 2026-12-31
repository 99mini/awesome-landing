import { assignInlineVars } from "@vanilla-extract/dynamic";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./description-list.css";

export interface DescriptionListItem {
  /** Defaults to the index; give one when items change order */
  id?: string;
  term: ReactNode;
  details: ReactNode;
}

/** @deprecated Use `DescriptionListItem`, named after `DescriptionList` like the other item types. Removed in 1.0 */
export type DescriptionItem = DescriptionListItem;

export interface DescriptionListProps {
  items: readonly DescriptionListItem[];
  /** Columns of fields (default 1) */
  columns?: number;
  className?: string;
}

/** A record's fields as names and values, in a `<dl>`. */
export function DescriptionList({ items, columns = 1, className }: DescriptionListProps) {
  return (
    <dl
      className={cx(css.root, className)}
      style={columns === 1 ? undefined : assignInlineVars({ [css.columns]: String(columns) })}
    >
      {items.map((item, i) => (
        <div key={item.id ?? i} className={css.item}>
          <dt className={css.term}>{item.term}</dt>
          <dd className={css.details}>{item.details}</dd>
        </div>
      ))}
    </dl>
  );
}
