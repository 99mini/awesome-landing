import type { ControlValues } from "../types";
import { AnalogClock } from "./analog-clock";
import * as css from "./demo.css";

export default function Demo({ smooth, secondHand, size }: ControlValues) {
  return (
    <AnalogClock
      className={css.clock}
      smooth={smooth === 1}
      secondHand={secondHand !== 0}
      size={size}
    />
  );
}
