import type { ControlValues } from "../types";
import { MagneticButton } from "./magnetic-button";
import * as css from "./demo.css";

export default function Demo({ strength }: ControlValues) {
  return (
    <MagneticButton className={css.button} strength={strength}>
      Get started
    </MagneticButton>
  );
}
