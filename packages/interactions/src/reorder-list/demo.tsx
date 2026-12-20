import { useState } from "react";
import { ReorderList } from "./reorder-list";
import * as css from "./demo.css";

const INITIAL = ["Design", "Prototype", "Test", "Ship"] as const;

export default function Demo() {
  const [items, setItems] = useState<(typeof INITIAL)[number][]>([...INITIAL]);

  return (
    <ReorderList
      className={css.list}
      itemClassName={css.item}
      handleClassName={css.handle}
      items={items}
      onReorder={setItems}
      renderItem={(item) => <span>{item}</span>}
    />
  );
}
