import type { ControlValues } from "../types";
import { TiltCard } from "./tilt-card";
import * as css from "./demo.css";

export default function Demo({ maxTilt }: ControlValues) {
  return (
    <TiltCard maxTilt={maxTilt}>
      <div className={css.card}>Hover me</div>
    </TiltCard>
  );
}
