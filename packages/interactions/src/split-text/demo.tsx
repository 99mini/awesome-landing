import type { ControlValues } from "../types";
import { SplitText } from "./split-text";
import * as css from "./demo.css";

export default function Demo({ stagger }: ControlValues) {
  return (
    <h2 className={css.heading}>
      <SplitText text="Build something beautiful." stagger={stagger} />
    </h2>
  );
}
