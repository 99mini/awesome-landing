import type { ControlValues } from "../types";
import { TextScramble } from "./text-scramble";
import * as css from "./demo.css";

export default function Demo({ duration }: ControlValues) {
  return (
    <p className={css.text}>
      <TextScramble text="DECODING THE FUTURE" duration={duration} />
    </p>
  );
}
