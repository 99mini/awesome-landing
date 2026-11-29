import { useState } from "react";
import type { ControlValues } from "../types.ts";
import { BottomSheet } from "./bottom-sheet.tsx";
import * as css from "./demo.css.ts";

const STOPS = [
  "City Hall",
  "Riverside Park",
  "Old Market",
  "Museum Row",
  "North Station",
  "Harbor",
  "Airport",
];

export default function Demo({ low = 45, duration }: ControlValues) {
  const [open, setOpen] = useState(false);
  return (
    <div className={css.area}>
      <button type="button" className={css.open} onClick={() => setOpen(true)}>
        Show stops
      </button>
      <p className={css.hint}>Drag the handle, or focus it and use ↑ and ↓.</p>
      <BottomSheet
        contained
        open={open}
        onOpenChange={setOpen}
        label="Stops on this route"
        snapPoints={[low / 100, 0.92]}
        duration={duration}
        className={css.sheet}
        backdropClassName={css.backdrop}
        closeClassName={css.close}
      >
        <h3 className={css.title}>Stops on this route</h3>
        <ol className={css.list}>
          {STOPS.map((stop, i) => (
            <li key={stop} className={css.stop}>
              <span className={css.time}>{`${8 + i}:${i % 2 ? "30" : "05"}`}</span>
              {stop}
            </li>
          ))}
        </ol>
      </BottomSheet>
    </div>
  );
}
