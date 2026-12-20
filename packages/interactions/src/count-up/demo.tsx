import type { ControlValues } from "../types";
import { CountUp } from "./count-up";
import * as css from "./demo.css";

export default function Demo({ to = 12800, duration }: ControlValues) {
  return (
    <div className={css.stat}>
      <CountUp className={css.number} to={to} duration={duration} />
      <span className={css.label}>interactions shipped</span>
    </div>
  );
}
