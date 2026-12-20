import type { ControlValues } from "../types";
import { CursorFollower } from "./cursor-follower";
import * as css from "./demo.css";

export default function Demo({ size, stiffness }: ControlValues) {
  return (
    <CursorFollower className={css.area} dotClassName={css.dot} size={size} stiffness={stiffness}>
      <p className={css.hint}>Move your cursor here</p>
    </CursorFollower>
  );
}
